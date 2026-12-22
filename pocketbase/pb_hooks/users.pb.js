/// <reference path="../pb_data/types.d.ts" />

/**
 * Planvas - Server-side guards for user management
 *
 * Handlers run in isolated contexts: everything they use is declared inside.
 */

// The very first account becomes admin; afterwards only admins create accounts.
onRecordCreateRequest((e) => {
  if (e.hasSuperuserAuth()) return e.next();

  if ($app.countRecords("users") === 0) {
    e.record.set("isAdmin", true);
  } else if (!e.auth || !e.auth.getBool("isAdmin")) {
    throw new ForbiddenError("Only administrators can create accounts.");
  }

  e.next();
}, "users");

// There is always at least one admin.
onRecordUpdateRequest((e) => {
  const wasAdmin = e.record.original().getBool("isAdmin");
  if (wasAdmin && !e.record.getBool("isAdmin")) {
    const admins = $app.countRecords("users", $dbx.hashExp({ isAdmin: true }));
    if (admins <= 1) {
      throw new BadRequestError("The last administrator cannot lose the admin role.");
    }
  }

  e.next();
}, "users");

// Deleting an account hands its projects to `?transfer_to=<userId>`.
onRecordDeleteRequest((e) => {
  const user = e.record;

  if (user.getBool("isAdmin")) {
    const admins = $app.countRecords("users", $dbx.hashExp({ isAdmin: true }));
    if (admins <= 1) {
      throw new BadRequestError("The last administrator cannot be deleted.");
    }
  }

  const projects = $app.findRecordsByFilter("projects", "user_id = {:id}", "", 0, 0, { id: user.id });

  if (projects.length > 0) {
    const transferTo = String(e.requestInfo().query["transfer_to"] || "").trim();
    if (!transferTo) {
      throw new BadRequestError("This user owns projects: pass transfer_to with the id of the new owner.");
    }
    if (transferTo === user.id) {
      throw new BadRequestError("transfer_to must be a different user.");
    }

    let recipient = null;
    try {
      recipient = $app.findRecordById("users", transferTo);
    } catch (_) {
      throw new BadRequestError("transfer_to does not match an existing user.");
    }

    $app.runInTransaction((txApp) => {
      for (const project of projects) {
        project.set("user_id", recipient.id);
        txApp.save(project);

        // The new owner no longer needs a separate grant on the project
        try {
          const grant = txApp.findFirstRecordByFilter(
            "project_permissions",
            "user_id = {:userId} && project_id = {:projectId}",
            { userId: recipient.id, projectId: project.id }
          );
          txApp.delete(grant);
        } catch (_) {
          // no grant
        }
      }
    });
  }

  e.next();
}, "users");
