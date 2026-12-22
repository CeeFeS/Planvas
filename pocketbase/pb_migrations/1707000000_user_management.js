/// <reference path="../pb_data/types.d.ts" />

/**
 * Planvas - User management and admin role
 *
 * - Adds the `isAdmin` (bool) field to users if it does not exist yet.
 * - Installs without an admin promote their oldest account, so the role no
 *   longer depends on a browser's localStorage.
 * - Locks down the users collection: only admins create other accounts (the
 *   first account is created through pb_hooks/users.pb.js), nobody grants
 *   themselves the admin role, admins manage email/password of every account.
 * - Admins read and manage every project and its planning data.
 *
 * Idempotent: safe to re-apply; overwrites API rules on existing collections.
 */

const AUTH = "@request.auth.id != ''";
const ADMIN = "@request.auth.isAdmin = true";

function grantedOn(projectPath, extra) {
  return (
    "(@collection.project_permissions.user_id ?= @request.auth.id && @collection.project_permissions.project_id ?= " +
    projectPath +
    (extra || "") +
    ")"
  );
}

function sharedOn(prefix) {
  return (
    "(" + prefix + "share_enabled = true && " + prefix + "share_token != '' && " +
    prefix + "share_token = @request.query.share_token)"
  );
}

/**
 * Rules for a collection that belongs to a project through `prefix`
 * ("" for projects itself, "project_id." for tasks, ...).
 * With `withAdmin`, admins pass every rule.
 */
function planningRules(prefix, withAdmin) {
  const projectPath = prefix === "" ? "id" : prefix.slice(0, -1);
  const owner = "(" + prefix + "user_id = @request.auth.id)";
  const access = grantedOn(projectPath);
  const edit = grantedOn(projectPath, ' && @collection.project_permissions.permission_level ?= "edit"');
  const share = sharedOn(prefix);
  const admin = withAdmin ? ADMIN + " || " : "";

  return {
    read: admin + owner + " || " + access + " || " + share,
    write: AUTH + " && (" + admin + owner + " || " + edit + ")",
    presenceRead: admin + owner + " || " + access,
    presenceWrite: AUTH + " && (" + admin + owner + " || " + access + ")",
    ownerOnly: withAdmin ? ADMIN + " || " + prefix + "user_id = @request.auth.id" : prefix + "user_id = @request.auth.id",
  };
}

function applyRules(app, withAdmin) {
  const setRules = (name, rules) => {
    try {
      const col = app.findCollectionByNameOrId(name);
      for (const key of Object.keys(rules)) col[key] = rules[key];
      app.save(col);
      console.log("✅ Updated rules for " + name);
    } catch (e) {
      console.log("⚠️ Could not update rules for " + name + ": " + e);
    }
  };

  const project = planningRules("", withAdmin);
  setRules("projects", {
    listRule: project.read,
    viewRule: project.read,
    createRule: AUTH,
    updateRule: project.ownerOnly,
    deleteRule: project.ownerOnly,
  });

  const viaProject = planningRules("project_id.", withAdmin);
  for (const name of ["tasks", "custom_columns"]) {
    setRules(name, {
      listRule: viaProject.read,
      viewRule: viaProject.read,
      createRule: viaProject.write,
      updateRule: viaProject.write,
      deleteRule: viaProject.write,
    });
  }

  const viaTask = planningRules("task_id.project_id.", withAdmin);
  setRules("resources", {
    listRule: viaTask.read,
    viewRule: viaTask.read,
    createRule: viaTask.write,
    updateRule: viaTask.write,
    deleteRule: viaTask.write,
  });

  const viaResource = planningRules("resource_id.task_id.project_id.", withAdmin);
  setRules("allocations", {
    listRule: viaResource.read,
    viewRule: viaResource.read,
    createRule: viaResource.write,
    updateRule: viaResource.write,
    deleteRule: viaResource.write,
  });

  const viaColumn = planningRules("column_id.project_id.", withAdmin);
  setRules("custom_values", {
    listRule: viaColumn.read,
    viewRule: viaColumn.read,
    createRule: viaColumn.write,
    updateRule: viaColumn.write,
    deleteRule: viaColumn.write,
  });

  setRules("presence", {
    listRule: viaProject.presenceRead,
    viewRule: viaProject.presenceRead,
    createRule: viaProject.presenceWrite,
    updateRule: viaProject.presenceWrite,
    deleteRule: viaProject.presenceWrite,
  });

  const admin = withAdmin ? ADMIN + " || " : "";
  setRules("project_permissions", {
    listRule: admin + "user_id = @request.auth.id || project_id.user_id = @request.auth.id",
    viewRule: admin + "user_id = @request.auth.id || project_id.user_id = @request.auth.id",
    createRule: AUTH + " && (" + admin + "project_id.user_id = @request.auth.id)",
    updateRule: admin + "project_id.user_id = @request.auth.id",
    deleteRule: admin + "project_id.user_id = @request.auth.id",
  });
}

migrate((app) => {
  const users = app.findCollectionByNameOrId("users");

  if (!users.fields.find((f) => f.name === "isAdmin")) {
    users.fields.push(new Field({ name: "isAdmin", type: "bool", required: false }));
    app.save(users);
    console.log("✅ Added 'isAdmin' field to users");
  } else {
    console.log("ℹ️ 'isAdmin' field already exists");
  }

  users.listRule = AUTH;
  users.viewRule = AUTH;
  // Open on purpose: pb_hooks/users.pb.js lets the very first account through
  // (as admin) and afterwards only admins.
  users.createRule = "";
  users.updateRule = ADMIN + " || (@request.auth.id = id && @request.body.isAdmin:isset = false)";
  users.deleteRule = ADMIN + " && @request.auth.id != id";
  users.manageRule = ADMIN;
  app.save(users);
  console.log("✅ Secured users collection");

  const admins = app.findRecordsByFilter("users", "isAdmin = true", "", 1, 0);
  if (admins.length === 0) {
    const oldest = app.findRecordsByFilter("users", "", "created", 1, 0);
    if (oldest.length > 0) {
      oldest[0].set("isAdmin", true);
      app.save(oldest[0]);
      console.log("✅ Promoted the oldest account to admin: " + oldest[0].email());
    }
  }

  applyRules(app, true);
  console.log("🎉 User management migration complete");
}, (app) => {
  try {
    const users = app.findCollectionByNameOrId("users");
    users.createRule = "";
    users.updateRule = "@request.auth.id = id || " + ADMIN;
    users.deleteRule = ADMIN;
    users.manageRule = null;
    app.save(users);
  } catch (e) {
    console.log("⚠️ Rollback users failed: " + e);
  }
  applyRules(app, false);
});
