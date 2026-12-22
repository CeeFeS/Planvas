// i18n translations for Planvas
// Supports German (de) and English (en)

export type Language = 'de' | 'en'

export const LANGUAGE_NAMES: Record<Language, string> = {
  de: 'Deutsch',
  en: 'English',
}

// All translations organized by component/feature
export const translations = {
  // Common / Shared
  common: {
    loading: { de: 'Laden...', en: 'Loading...' },
    error: { de: 'Fehler', en: 'Error' },
    save: { de: 'Speichern', en: 'Save' },
    cancel: { de: 'Abbrechen', en: 'Cancel' },
    delete: { de: 'Löschen', en: 'Delete' },
    edit: { de: 'Bearbeiten', en: 'Edit' },
    close: { de: 'Schließen', en: 'Close' },
    add: { de: 'Hinzufügen', en: 'Add' },
    create: { de: 'Erstellen', en: 'Create' },
    back: { de: 'Zurück', en: 'Back' },
    done: { de: 'Fertig', en: 'Done' },
    yes: { de: 'Ja', en: 'Yes' },
    no: { de: 'Nein', en: 'No' },
    search: { de: 'Suchen', en: 'Search' },
    you: { de: 'Du', en: 'You' },
    unnamed: { de: 'Unbenannt', en: 'Unnamed' },
    unknown: { de: 'Unbekannt', en: 'Unknown' },
    projects: { de: 'Projekte', en: 'Projects' },
    settings: { de: 'Einstellungen', en: 'Settings' },
    today: { de: 'Heute', en: 'Today' },
  },

  // Auth / Login
  auth: {
    login: { de: 'Anmelden', en: 'Sign In' },
    loggingIn: { de: 'Anmelden...', en: 'Signing In...' },
    logout: { de: 'Abmelden', en: 'Sign Out' },
    email: { de: 'E-Mail', en: 'Email' },
    password: { de: 'Passwort', en: 'Password' },
    emailPlaceholder: { de: 'name@beispiel.de', en: 'name@example.com' },
    loginTitle: { de: 'Melde dich an, um fortzufahren', en: 'Sign in to continue' },
    loginError: { de: 'Bitte E-Mail und Passwort eingeben', en: 'Please enter email and password' },
    invalidCredentials: { de: 'Ungültige Anmeldedaten. Bitte überprüfe E-Mail und Passwort.', en: 'Invalid credentials. Please check your email and password.' },
    genericError: { de: 'Ein Fehler ist aufgetreten', en: 'An error occurred' },
    contactAdmin: { de: 'Wende dich an einen Administrator,\nfalls du keinen Zugang hast.', en: 'Contact an administrator\nif you don\'t have access.' },
    notLoggedIn: { de: 'Nicht angemeldet', en: 'Not logged in' },
  },

  // Setup Screen
  setup: {
    welcome: { de: 'Willkommen bei Planvas!', en: 'Welcome to Planvas!' },
    createAdmin: { de: 'Erstelle deinen ersten Administrator-Account', en: 'Create your first admin account' },
    initialSetup: { de: 'Ersteinrichtung', en: 'Initial Setup' },
    firstUserInfo: { de: 'Dies ist der erste Benutzer und wird automatisch als Administrator angelegt.', en: 'This is the first user and will be automatically created as an administrator.' },
    yourName: { de: 'Dein Name', en: 'Your Name' },
    namePlaceholder: { de: 'Max Mustermann', en: 'John Doe' },
    adminEmailPlaceholder: { de: 'admin@beispiel.de', en: 'admin@example.com' },
    minChars: { de: 'Min. 8 Zeichen', en: 'Min. 8 characters' },
    fillAllFields: { de: 'Bitte alle Felder ausfüllen', en: 'Please fill in all fields' },
    minPassword: { de: 'Passwort muss mindestens 8 Zeichen haben', en: 'Password must be at least 8 characters' },
    createAdminError: { de: 'Fehler beim Erstellen des Administrators', en: 'Error creating administrator' },
    settingUp: { de: 'Wird eingerichtet...', en: 'Setting up...' },
    createAdminBtn: { de: 'Administrator erstellen', en: 'Create Administrator' },
  },

  // Header
  header: {
    newProject: { de: 'Neues Projekt', en: 'New Project' },
    administrator: { de: 'Administrator', en: 'Administrator' },
    toggleTheme: { de: 'Design umschalten', en: 'Toggle theme' },
    toggleLanguage: { de: 'Sprache umschalten', en: 'Switch language' },
  },

  // Sidebar
  sidebar: {
    closeSidebar: { de: 'Sidebar schließen', en: 'Close Sidebar' },
    noProjects: { de: 'Noch keine Projekte vorhanden', en: 'No projects yet' },
  },

  // Settings Modal
  settings: {
    title: { de: 'Einstellungen', en: 'Settings' },
    subtitle: { de: 'Konto & Verwaltung', en: 'Account & Management' },
    profile: { de: 'Profil', en: 'Profile' },
    administration: { de: 'Administration', en: 'Administration' },
    language: { de: 'Sprache', en: 'Language' },
    languageDesc: { de: 'Wähle die Sprache der Benutzeroberfläche', en: 'Choose the interface language' },
    languageSavedLocally: { de: 'Die Spracheinstellung wird lokal gespeichert.', en: 'Language preference is saved locally.' },
    appearance: { de: 'Darstellung', en: 'Appearance' },
    appearanceDesc: { de: 'Wähle das Erscheinungsbild der Oberfläche', en: 'Choose the look of the interface' },
    themeLight: { de: 'Hell', en: 'Light' },
    themeDark: { de: 'Dunkel', en: 'Dark' },
    themeSystem: { de: 'System', en: 'System' },
    themeLightDesc: { de: 'Helles Design', en: 'Light theme' },
    themeDarkDesc: { de: 'Dunkles Design, schont die Augen', en: 'Dark theme, easy on the eyes' },
    themeSystemDesc: { de: 'Folgt der Systemeinstellung', en: 'Follows your system setting' },
    themeSavedLocally: { de: 'Die Darstellung wird lokal gespeichert.', en: 'The appearance is saved locally.' },
    api: { de: 'API & MCP', en: 'API & MCP' },
    apiDesc: {
      de: 'Skripte, Integrationen und KI-Assistenten mit Planvas verbinden.',
      en: 'Connect scripts, integrations and AI assistants to Planvas.',
    },
    apiTokenHint: {
      de: 'Dein Sitzungs-Token funktioniert für API und MCP (ca. 7 Tage gültig). Behandle es wie ein Passwort.',
      en: 'Your session token works for the API and MCP (valid for about 7 days). Treat it like a password.',
    },
    copyToken: { de: 'Token kopieren', en: 'Copy token' },
    openDocs: { de: 'Dokumentation öffnen', en: 'Open documentation' },
  },

  // Developer documentation (/docs)
  docs: {
    title: { de: 'API & MCP', en: 'API & MCP' },
    subtitle: { de: 'Entwicklerdokumentation dieser Planvas-Instanz', en: 'Developer documentation for this Planvas instance' },
    search: { de: 'Endpunkte und Tools suchen …', en: 'Search endpoints and tools …' },
    noResults: { de: 'Keine Treffer für diese Suche.', en: 'Nothing matches your search.' },
    navOverview: { de: 'Überblick', en: 'Overview' },
    navAuth: { de: 'Authentifizierung', en: 'Authentication' },
    navConcepts: { de: 'Grundlagen', en: 'Concepts' },
    navRest: { de: 'REST-API', en: 'REST API' },
    navMcp: { de: 'MCP-Server', en: 'MCP server' },
    navMcpSetup: { de: 'Client einrichten', en: 'Client setup' },
    navMcpTools: { de: 'Tools', en: 'Tools' },
    overviewText: {
      de: 'Planvas lässt sich über eine REST-API und einen MCP-Server steuern. Beide arbeiten mit den Rechten des angemeldeten Kontos, und jede Änderung erscheint sofort in geöffneten Planungsansichten.',
      en: 'Planvas can be controlled through a REST API and an MCP server. Both act with the rights of the signed-in account, and every change shows up immediately in open planning grids.',
    },
    baseUrl: { de: 'Basis-URL', en: 'Base URL' },
    mcpUrl: { de: 'MCP-Endpunkt', en: 'MCP endpoint' },
    version: { de: 'Version', en: 'Version' },
    downloadSpec: { de: 'OpenAPI 3.1 herunterladen', en: 'Download OpenAPI 3.1' },
    specHint: {
      de: 'Maschinenlesbare Beschreibung für Postman, Insomnia, Bruno, Code-Generatoren und andere OpenAPI-Werkzeuge.',
      en: 'Machine-readable description for Postman, Insomnia, Bruno, code generators and other OpenAPI tools.',
    },
    authText: {
      de: 'Melde dich mit E-Mail und Passwort an und sende das erhaltene Token bei jeder Anfrage im Authorization-Header mit. Tokens gelten etwa 7 Tage; über /auth/refresh bekommst du rechtzeitig ein neues.',
      en: 'Log in with email and password and send the token you get with every request in the Authorization header. Tokens last about 7 days; /auth/refresh hands out a new one in time.',
    },
    authStepLogin: { de: '1. Token holen', en: '1. Get a token' },
    authStepUse: { de: '2. Token mitsenden', en: '2. Send the token' },
    sessionToken: { de: 'Token dieser Sitzung', en: 'Token of this session' },
    sessionTokenDesc: {
      de: 'Du bist angemeldet – dein Sitzungs-Token funktioniert direkt für API und MCP. Behandle es wie ein Passwort.',
      en: 'You are signed in, so your session token works for the API and MCP right away. Treat it like a password.',
    },
    show: { de: 'Anzeigen', en: 'Show' },
    hide: { de: 'Verbergen', en: 'Hide' },
    copy: { de: 'Kopieren', en: 'Copy' },
    copied: { de: 'Kopiert', en: 'Copied' },
    conceptSlots: { de: 'Daten und Zeitslots', en: 'Dates and slots' },
    conceptSlotsText: {
      de: 'Daten sind immer YYYY-MM-DD. Die Auflösung eines Projekts (Tag, Woche, Monat, Jahr) bestimmt die Größe eines Slots. Jedes Datum innerhalb eines Slots adressiert diesen Slot; Wochen beginnen montags.',
      en: 'Dates are always YYYY-MM-DD. A project’s resolution (day, week, month, year) sets the size of a slot. Any date inside a slot addresses that slot; weeks start on Monday.',
    },
    conceptPermissions: { de: 'Berechtigungen', en: 'Permissions' },
    conceptPermissionsText: {
      de: 'Eigentümer-, Bearbeitungs- und Leserechte gelten genau wie in der App. Ohne Zugriff sieht ein Datensatz aus, als gäbe es ihn nicht (404).',
      en: 'Owner, edit and view access apply exactly as in the app. Without access a record looks as if it did not exist (404).',
    },
    conceptLive: { de: 'Live-Sync', en: 'Live sync' },
    conceptLiveText: {
      de: 'Änderungen über API oder MCP landen in PocketBase und erscheinen sofort bei allen, die das Projekt geöffnet haben.',
      en: 'Changes made through the API or MCP land in PocketBase and appear immediately for everyone who has the project open.',
    },
    conceptErrors: { de: 'Fehler', en: 'Errors' },
    conceptErrorsText: {
      de: 'Fehler kommen als JSON mit Status, Meldung und bei ungültigen Eingaben mit Feld-Details.',
      en: 'Errors come back as JSON with status, message and, for invalid input, field details.',
    },
    parameters: { de: 'Parameter', en: 'Parameters' },
    requestBody: { de: 'Request-Body', en: 'Request body' },
    responses: { de: 'Antworten', en: 'Responses' },
    required: { de: 'Pflicht', en: 'required' },
    noAuth: { de: 'ohne Anmeldung', en: 'no auth' },
    showFields: { de: 'Felder anzeigen', en: 'Show fields' },
    hideFields: { de: 'Felder verbergen', en: 'Hide fields' },
    tryIt: { de: 'Ausprobieren', en: 'Try it' },
    send: { de: 'Anfrage senden', en: 'Send request' },
    sending: { de: 'Wird gesendet …', en: 'Sending …' },
    tryItWarning: {
      de: 'Läuft mit deinem Konto auf deinen echten Daten.',
      en: 'Runs against your real data with your account.',
    },
    confirmDelete: { de: 'Diese Anfrage löscht Daten. Wirklich senden?', en: 'This request deletes data. Send it?' },
    response: { de: 'Antwort', en: 'Response' },
    requestFailed: { de: 'Anfrage fehlgeschlagen', en: 'Request failed' },
    exampleResponse: { de: 'Beispielantwort', en: 'Example response' },
    mcpIntro: {
      de: 'Über den MCP-Server lesen und bearbeiten KI-Assistenten wie Claude, Cursor oder GitHub Copilot deine Pläne. Er spricht Streamable HTTP, arbeitet zustandslos und akzeptiert dasselbe Bearer-Token wie die REST-API.',
      en: 'The MCP server lets AI assistants such as Claude, Cursor or GitHub Copilot read and edit your plans. It speaks Streamable HTTP, is stateless and accepts the same bearer token as the REST API.',
    },
    mcpTransport: { de: 'Transport', en: 'Transport' },
    mcpTransportValue: { de: 'Streamable HTTP, zustandslos (nur POST)', en: 'Streamable HTTP, stateless (POST only)' },
    mcpAuth: { de: 'Authentifizierung', en: 'Authentication' },
    mcpServer: { de: 'Server', en: 'Server' },
    mcpInsertToken: { de: 'Mein Sitzungs-Token in die Konfiguration einsetzen', en: 'Insert my session token into the config' },
    mcpTokenHint: {
      de: 'MCP-Clients speichern das Token in ihrer Konfiguration. Ersetze es, wenn es abläuft (nach etwa 7 Tagen).',
      en: 'MCP clients keep the token in their config. Replace it when it expires (after about 7 days).',
    },
    mcpInstructions: { de: 'Hinweise, die der Server dem Assistenten mitgibt', en: 'Instructions the server gives the assistant' },
    mcpToolsText: {
      de: 'Diese Liste kommt direkt vom laufenden MCP-Server – genau das, was ein Client über tools/list erhält.',
      en: 'This list comes straight from the running MCP server – exactly what a client receives from tools/list.',
    },
    toolInput: { de: 'Eingabe', en: 'Input' },
    toolNoInput: { de: 'Keine Eingabe nötig.', en: 'No input needed.' },
    exampleCall: { de: 'Beispielaufruf (JSON-RPC)', en: 'Example call (JSON-RPC)' },
    readOnly: { de: 'nur lesend', en: 'read-only' },
    writes: { de: 'schreibend', en: 'writes' },
    destructive: { de: 'löschend', en: 'destructive' },
    idempotent: { de: 'idempotent', en: 'idempotent' },
  },

  // Profile Panel
  profile: {
    yourProfile: { de: 'Dein Profil', en: 'Your Profile' },
    accountInfo: { de: 'Kontoinformationen', en: 'Account Information' },
    userId: { de: 'Benutzer-ID', en: 'User ID' },
    emailVerified: { de: 'E-Mail verifiziert', en: 'Email Verified' },
    role: { de: 'Rolle', en: 'Role' },
    administrator: { de: 'Administrator', en: 'Administrator' },
    user: { de: 'Benutzer', en: 'User' },
    createdAt: { de: 'Erstellt am', en: 'Created On' },
    name: { de: 'Name', en: 'Name' },
    nameSaved: { de: 'Name gespeichert', en: 'Name saved' },
    nameError: { de: 'Name konnte nicht gespeichert werden', en: 'Could not save the name' },
    changePassword: { de: 'Passwort ändern', en: 'Change password' },
    currentPassword: { de: 'Aktuelles Passwort', en: 'Current password' },
    newPassword: { de: 'Neues Passwort', en: 'New password' },
    confirmPassword: { de: 'Neues Passwort bestätigen', en: 'Confirm new password' },
    passwordMismatch: { de: 'Die Passwörter stimmen nicht überein', en: 'The passwords do not match' },
    passwordChanged: { de: 'Passwort geändert', en: 'Password changed' },
    passwordError: {
      de: 'Passwort konnte nicht geändert werden. Stimmt das aktuelle Passwort?',
      en: 'Could not change the password. Is the current password correct?',
    },
  },

  // Admin Panel
  admin: {
    title: { de: 'Administration', en: 'Administration' },
    subtitle: { de: 'Verwalte Benutzer, Rollen und Projekte', en: 'Manage users, roles and projects' },
    users: { de: 'Benutzer', en: 'Users' },
    projectsTab: { de: 'Projekte', en: 'Projects' },
    searchUsers: { de: 'Benutzer suchen...', en: 'Search users...' },
    addUser: { de: 'Benutzer hinzufügen', en: 'Add User' },
    loadingError: { de: 'Fehler beim Laden der Benutzer', en: 'Error loading users' },
    cannotChangeOwnAdmin: { de: 'Du kannst deinen eigenen Admin-Status nicht ändern', en: 'You cannot change your own admin status' },
    adminToggleError: { de: 'Fehler beim Ändern des Admin-Status', en: 'Error changing admin status' },
    cannotDeleteSelf: { de: 'Du kannst dich nicht selbst löschen', en: 'You cannot delete yourself' },
    deleteUserTitle: { de: 'Benutzer löschen', en: 'Delete user' },
    deleteUserText: {
      de: '„{name}“ wird endgültig gelöscht, ebenso alle Freigaben dieses Kontos.',
      en: '“{name}” will be deleted for good, together with all access this account was given.',
    },
    transferProjectsTo: { de: 'Neuer Besitzer der {count} Projekte', en: 'New owner of the {count} projects' },
    transferProjectsToOne: { de: 'Neuer Besitzer des Projekts', en: 'New owner of the project' },
    noProjectsToTransfer: { de: 'Der Benutzer besitzt keine Projekte.', en: 'This user owns no projects.' },
    deleteUserError: { de: 'Fehler beim Löschen des Benutzers', en: 'Error deleting user' },
    editUser: { de: 'Benutzer bearbeiten', en: 'Edit user' },
    updateUserError: {
      de: 'Fehler beim Speichern des Benutzers. E-Mail evtl. bereits vergeben.',
      en: 'Error saving user. Email may already be in use.',
    },
    newPassword: { de: 'Neues Passwort', en: 'New password' },
    newPasswordHint: { de: 'Leer lassen, um es beizubehalten', en: 'Leave empty to keep it' },
    isAdministrator: { de: 'Administrator', en: 'Administrator' },
    projectCount: { de: '{count} Projekte', en: '{count} projects' },
    projectCountOne: { de: '1 Projekt', en: '1 project' },
    createdOn: { de: 'angelegt am', en: 'created' },
    owner: { de: 'Besitzer', en: 'Owner' },
    transferOwner: { de: 'Besitzer ändern', en: 'Change owner' },
    transferOwnerError: { de: 'Fehler beim Übertragen des Projekts', en: 'Error transferring the project' },
    noUsersFound: { de: 'Keine Benutzer gefunden', en: 'No users found' },
    noUsersYet: { de: 'Noch keine Benutzer vorhanden', en: 'No users yet' },
    revokeAdmin: { de: 'Admin-Rechte entziehen', en: 'Revoke admin rights' },
    makeAdmin: { de: 'Zum Admin machen', en: 'Make admin' },
    deleteUser: { de: 'Benutzer löschen', en: 'Delete user' },
    addUserTitle: { de: 'Neuen Benutzer hinzufügen', en: 'Add New User' },
    name: { de: 'Name', en: 'Name' },
    createAsAdmin: { de: 'Als Administrator anlegen', en: 'Create as administrator' },
    createUserError: { de: 'Fehler beim Erstellen des Benutzers. E-Mail evtl. bereits vergeben.', en: 'Error creating user. Email may already be in use.' },
    selectProject: { de: 'Projekt auswählen', en: 'Select Project' },
    permissionsFor: { de: 'Berechtigungen für', en: 'Permissions for' },
    addPermission: { de: 'Berechtigung hinzufügen', en: 'Add Permission' },
    adminsHaveFullAccess: { de: 'Besitzer und Administratoren haben immer vollen Zugriff.', en: 'Owners and administrators always have full access.' },
    noPermissionsYet: { de: 'Keine spezifischen Berechtigungen vergeben', en: 'No specific permissions assigned' },
    view: { de: 'Ansehen', en: 'View' },
    edit: { de: 'Bearbeiten', en: 'Edit' },
    removePermission: { de: 'Berechtigung entfernen', en: 'Remove permission' },
    selectUser: { de: 'Benutzer auswählen...', en: 'Select user...' },
    permission: { de: 'Berechtigung', en: 'Permission' },
    viewOnly: { de: 'Nur Lesezugriff', en: 'Read-only access' },
    fullAccess: { de: 'Vollzugriff', en: 'Full access' },
    noProjectsYet: { de: 'Noch keine Projekte vorhanden', en: 'No projects yet' },
    loadingDataError: { de: 'Fehler beim Laden der Daten', en: 'Error loading data' },
    loadingPermissionsError: { de: 'Fehler beim Laden der Berechtigungen', en: 'Error loading permissions' },
    updatePermissionError: { de: 'Fehler beim Aktualisieren der Berechtigung', en: 'Error updating permission' },
    deletePermissionError: { de: 'Fehler beim Entfernen der Berechtigung', en: 'Error removing permission' },
    addPermissionError: { de: 'Fehler beim Hinzufügen der Berechtigung', en: 'Error adding permission' },
  },

  // Dashboard / Projects Page
  dashboard: {
    myProjects: { de: 'Meine Projekte', en: 'My Projects' },
    projectOverview: { de: 'Übersicht aller Ressourcen-Planungen', en: 'Overview of all resource plans' },
    loadingError: { de: 'Fehler beim Laden der Projekte', en: 'Error loading projects' },
    deleteConfirm: { de: 'Möchtest du dieses Projekt wirklich löschen? Diese Aktion kann nicht rückgängig gemacht werden.', en: 'Do you really want to delete this project? This action cannot be undone.' },
    deleteError: { de: 'Fehler beim Löschen des Projekts', en: 'Error deleting project' },
    project: { de: 'Projekt', en: 'Project' },
    projectsCount: { de: 'Projekte', en: 'Projects' },
    noProjects: { de: 'Noch keine Projekte', en: 'No Projects Yet' },
    noProjectsDesc: { de: 'Erstelle dein erstes Projekt, um mit der Ressourcen-Planung zu beginnen.', en: 'Create your first project to start resource planning.' },
    createFirstProject: { de: 'Erstes Projekt erstellen', en: 'Create First Project' },
    shareProject: { de: 'Projekt teilen', en: 'Share Project' },
    deleteProject: { de: 'Projekt löschen', en: 'Delete Project' },
    owner: { de: 'Besitzer', en: 'Owner' },
    shared: { de: 'Geteilt', en: 'Shared' },
    createdAt: { de: 'Angelegt', en: 'Created' },
    updatedAt: { de: 'Aktualisiert', en: 'Updated' },
    resolution: { de: 'Auflösung', en: 'Resolution' },
    sortBy: { de: 'Sortieren', en: 'Sort by' },
    sortByPriority: { de: 'Priorität', en: 'Priority' },
    sortByName: { de: 'Name', en: 'Name' },
    sortByUpdated: { de: 'Zuletzt geändert', en: 'Last updated' },
    filterAll: { de: 'Alle', en: 'All' },
    priority: { de: 'Priorität', en: 'Priority' },
  },

  // Resolution labels
  resolutions: {
    day: { de: 'Tag', en: 'Day' },
    days: { de: 'Tage', en: 'Days' },
    week: { de: 'Woche', en: 'Week' },
    weeks: { de: 'Wochen', en: 'Weeks' },
    month: { de: 'Monat', en: 'Month' },
    months: { de: 'Monate', en: 'Months' },
    year: { de: 'Jahr', en: 'Year' },
    years: { de: 'Jahre', en: 'Years' },
    dayPlanning: { de: 'Tagesgenaue Planung', en: 'Day-by-day planning' },
    weekPlanning: { de: 'Wochenbasierte Planung', en: 'Week-based planning' },
    monthPlanning: { de: 'Monatsbasierte Planung', en: 'Month-based planning' },
    yearPlanning: { de: 'Jahresbasierte Planung', en: 'Year-based planning' },
  },

  // Priority labels
  priorities: {
    priority: { de: 'Priorität', en: 'Priority' },
    immediate: { de: 'Sofort', en: 'Immediate' },
    high: { de: 'Hoch', en: 'High' },
    medium: { de: 'Mittel', en: 'Medium' },
    low: { de: 'Niedrig', en: 'Low' },
    onHold: { de: 'On Hold', en: 'On Hold' },
    selectPriority: { de: 'Priorität wählen', en: 'Select priority' },
  },

  // Duration labels
  duration: {
    year: { de: 'Jahr', en: 'year' },
    years: { de: 'Jahre', en: 'years' },
    month: { de: 'Monat', en: 'month' },
    months: { de: 'Monate', en: 'months' },
    day: { de: 'Tag', en: 'day' },
    days: { de: 'Tage', en: 'days' },
    duration: { de: 'Dauer', en: 'Duration' },
  },

  // New Project Page
  newProject: {
    title: { de: 'Neues Projekt', en: 'New Project' },
    projectName: { de: 'Projektname', en: 'Project Name' },
    projectNamePlaceholder: { de: 'z.B. Produktentwicklung 2026', en: 'e.g. Product Development 2026' },
    resolution: { de: 'Auflösung', en: 'Resolution' },
    period: { de: 'Zeitraum', en: 'Period' },
    start: { de: 'Start', en: 'Start' },
    end: { de: 'Ende', en: 'End' },
    startDate: { de: 'Startdatum', en: 'Start Date' },
    endDate: { de: 'Enddatum', en: 'End Date' },
    selectDate: { de: 'Datum wählen', en: 'Select Date' },
    createProject: { de: 'Projekt erstellen', en: 'Create Project' },
    creating: { de: 'Wird erstellt...', en: 'Creating...' },
    nameRequired: { de: 'Bitte geben Sie einen Projektnamen ein.', en: 'Please enter a project name.' },
    datesRequired: { de: 'Bitte wählen Sie Start- und Enddatum.', en: 'Please select start and end dates.' },
    startBeforeEnd: { de: 'Das Startdatum muss vor dem Enddatum liegen.', en: 'Start date must be before end date.' },
    createError: { de: 'Projekt konnte nicht erstellt werden. Bitte versuchen Sie es erneut.', en: 'Project could not be created. Please try again.' },
  },

  // Project Detail Page
  projectDetail: {
    projectLoading: { de: 'Projekt wird geladen...', en: 'Loading project...' },
    accessDenied: { de: 'Zugriff verweigert', en: 'Access Denied' },
    noPermission: { de: 'Du hast keine Berechtigung für dieses Projekt.', en: 'You do not have permission for this project.' },
    backToOverview: { de: 'Zurück zur Übersicht', en: 'Back to Overview' },
    loadingError: { de: 'Fehler beim Laden', en: 'Error Loading' },
    projectName: { de: 'Projektbezeichnung', en: 'Project Name' },
    start: { de: 'Start', en: 'Start' },
    end: { de: 'Ende', en: 'End' },
    resolution: { de: 'Auflösung', en: 'Resolution' },
    readOnly: { de: 'Nur Lesezugriff', en: 'Read-only Access' },
    usersOnline: { de: 'Nutzer online', en: 'users online' },
    aloneHere: { de: 'Du bist alleine hier', en: 'You\'re alone here' },
    liveSyncActive: { de: 'Live-Sync aktiv', en: 'Live sync active' },
  },

  // Planning Grid
  grid: {
    task: { de: 'Aufgabe', en: 'Task' },
    resource: { de: 'Ressource', en: 'Resource' },
    start: { de: 'Beginn', en: 'Start' },
    end: { de: 'Ende', en: 'End' },
    total: { de: 'Σ', en: 'Σ' },
    expandAll: { de: 'Alle ausklappen', en: 'Expand all' },
    collapseAll: { de: 'Alle einklappen', en: 'Collapse all' },
    newTask: { de: 'Neue Aufgabe...', en: 'New task...' },
    newSubtask: { de: 'Neue Unteraufgabe...', en: 'New subtask...' },
    addSubtask: { de: 'Unteraufgabe hinzufügen', en: 'Add subtask' },
    indentHint: { de: 'Tab = einrücken, Umschalt+Tab = ausrücken', en: 'Tab to indent, Shift+Tab to outdent' },
    autoNumbered: { de: 'Nummer wird automatisch vergeben', en: 'Numbered automatically' },
    newResource: { de: 'Neue Ressource...', en: 'New resource...' },
    pressEnterToAdd: { de: 'Enter zum Hinzufügen', en: 'Press Enter to add' },
    clickToEdit: { de: 'Klicken zum Bearbeiten', en: 'Click to edit' },
    deleteTask: { de: 'Aufgabe löschen', en: 'Delete task' },
    deleteResource: { de: 'Ressource löschen', en: 'Delete resource' },
    deleteTaskConfirm: { de: 'wirklich löschen? Alle zugehörigen Ressourcen werden ebenfalls gelöscht.', en: 'really delete? All associated resources will also be deleted.' },
    deleteTaskWithSubtasksConfirm: { de: 'wirklich löschen? Unteraufgaben und alle zugehörigen Ressourcen werden ebenfalls gelöscht.', en: 'really delete? Subtasks and all associated resources will also be deleted.' },
    deleteResourceConfirm: { de: 'wirklich löschen?', en: 'really delete?' },
    clickToAssign: { de: 'Klicken zum Zuweisen', en: 'Click to assign' },
    resourceSummary: { de: 'Ressourcen-Übersicht', en: 'Resource Summary' },
    resources: { de: 'Ressourcen', en: 'Resources' },
    resourceSum: { de: 'Ressource (Summe)', en: 'Resource (Sum)' },
    minPercent: { de: 'Min %', en: 'Min %' },
    maxPercent: { de: 'Max %', en: 'Max %' },
    editMinAllocation: { de: 'Min. Auslastung bearbeiten', en: 'Edit min. allocation' },
    editMaxAllocation: { de: 'Max. Auslastung bearbeiten', en: 'Edit max. allocation' },
    overload: { de: 'Überbelastung', en: 'Overload' },
    underload: { de: 'Unterauslastung', en: 'Underload' },
    backTime: { de: 'Zurück', en: 'Back' },
    forwardTime: { de: 'Weiter', en: 'Forward' },
    atStart: { de: 'Am Anfang', en: 'At start' },
    atEnd: { de: 'Am Ende', en: 'At end' },
    stepYears: { de: '11 Jahre', en: '11 years' },
    stepMonths: { de: '13 Monate', en: '13 months' },
    stepWeeks: { de: '17 Wochen', en: '17 weeks' },
    stepDays: { de: '31 Tage', en: '31 days' },
    jumpToToday: { de: 'Zur aktuellen Spalte (heute)', en: 'Jump to current column (today)' },
    filterColumn: { de: 'Spalte filtern', en: 'Filter column' },
    clearFilter: { de: 'Filter zurücksetzen', en: 'Clear filter' },
    noFilterValues: { de: 'Keine Werte vorhanden', en: 'No values available' },
    filterSearch: { de: 'Suchen…', en: 'Search…' },
    filterSelectAll: { de: 'Alle auswählen', en: 'Select all' },
    filterDeselectAll: { de: 'Alle abwählen', en: 'Deselect all' },
    filterNoMatches: { de: 'Keine Treffer', en: 'No matches' },
    filterNoRows: { de: 'Keine Einträge entsprechen den aktiven Filtern.', en: 'No entries match the active filters.' },
    autoWidthHint: { de: 'Ziehen: Breite ändern · Doppelklick: automatische Breite', en: 'Drag: resize · Double-click: auto width' },
    resourceColor: { de: 'Ressourcenfarbe', en: 'Resource color' },
    setResourceColor: { de: 'Farbe für diese Ressource festlegen', en: 'Set a color for this resource' },
    resourceColorNone: { de: 'Pinselfarbe verwenden', en: 'Use brush color' },
    resourceColorHint: {
      de: 'Gilt für alle Ressourcen mit diesem Namen. Neue Zuweisungen werden in dieser Farbe gemalt – unabhängig von der Grundfarbe des Pinsels.',
      en: 'Applies to every resource with this name. New allocations are painted in this color, whatever the brush base color is.',
    },
    resourceColorShared: { de: '„{name}“ kommt {count}× im Projekt vor.', en: '“{name}” appears {count}× in this project.' },
    brushUsesResourceColor: { de: 'Pinsel malt in der Farbe von „{name}“', en: 'Brush paints in the color of “{name}”' },
    resourceColorRecolor: { de: 'Vorhandene Zuweisungen umfärben ({count})', en: 'Recolor existing allocations ({count})' },
    resourceColorApply: { de: 'Farbe übernehmen', en: 'Apply color' },
  },

  // Custom Columns
  customColumns: {
    addColumn: { de: 'Spalte hinzufügen', en: 'Add column' },
    newColumnName: { de: 'Neue Spalte', en: 'New column' },
    renameColumn: { de: 'Spalte umbenennen', en: 'Rename column' },
    deleteColumn: { de: 'Spalte löschen', en: 'Delete column' },
    deleteConfirm: { de: 'Spalte "{name}" wirklich löschen? Alle Einträge dieser Spalte gehen verloren.', en: 'Really delete column "{name}"? All entries in this column will be lost.' },
    clickToEdit: { de: 'Klicken zum Anzeigen & Bearbeiten', en: 'Click to view & edit' },
    clickToView: { de: 'Klicken zum Anzeigen', en: 'Click to view' },
    clickForMore: { de: 'Für mehr klicken', en: 'Click for more' },
    empty: { de: 'Leer', en: 'Empty' },
    modeEdit: { de: 'Bearbeiten', en: 'Edit' },
    modeView: { de: 'Lesen', en: 'View' },
    modeSource: { de: 'Quelltext', en: 'Source' },
    renderedHint: { de: 'Doppelklick auf eine Stelle oder „Bearbeiten“ zum Ändern', en: 'Double-click a spot or “Edit” to make changes' },
    emptyContent: { de: 'Noch nichts eingegeben …', en: 'Nothing entered yet …' },
    placeholder: { de: 'Text eingeben … Markdown & Zeilenumbrüche werden unterstützt.', en: 'Enter text … Markdown & line breaks are supported.' },
    markdownHint: { de: 'Markdown wird unterstützt · „- [ ] “ für Aufgaben · Strg/Cmd+Enter zum Speichern', en: 'Markdown supported · “- [ ] ” for tasks · Ctrl/Cmd+Enter to save' },
    toggleTask: { de: 'Aufgabe abhaken', en: 'Toggle task' },
    resizePane: { de: 'Ziehen: Höhe ändern · Doppelklick: Standardhöhe', en: 'Drag: resize · Double-click: default height' },
    viewOnlyHint: { de: 'Nur-Lesen-Ansicht', en: 'View-only' },
  },

  // Brush Editor
  brush: {
    baseColor: { de: 'Grundfarbe', en: 'Base Color' },
    resourceUsage: { de: 'Ressourceneinsatz', en: 'Resource Allocation' },
    saveNewValue: { de: 'Neuen Prozentwert speichern', en: 'Save new percentage value' },
    placeholder: { de: 'z.B. 33.5', en: 'e.g. 33.5' },
    maxReached: { de: 'Maximum erreicht', en: 'Maximum reached' },
    customValues: { de: 'Prozentwerte', en: 'Percentage values' },
    addCustomValue: { de: 'Wert hinzufügen', en: 'Add value' },
    removeCustomValue: { de: 'Wert entfernen', en: 'Remove value' },
    intensityScale: { de: 'Intensitäts-Skala', en: 'Intensity Scale' },
    activeBrush: { de: 'Aktiver Pinsel', en: 'Active Brush' },
    settingsTooltip: { de: 'Farbe & Prozentwerte verwalten', en: 'Manage color & percentages' },
    editPercentage: { de: 'Prozentwert bearbeiten', en: 'Edit percentage' },
    editPercentageHint: { de: 'Nochmals klicken zum Bearbeiten · Enter setzen · Shift+Enter als Preset', en: 'Click again to edit · Enter to apply · Shift+Enter as preset' },
    shortcutHint: { de: 'Taste {n}', en: 'Key {n}' },
    keyboardHints: { de: '1–9 und 0 = Presets in Reihenfolge · [ / ] · Scroll', en: '1–9 and 0 = presets in order · [ / ] · scroll' },
    presetsCount: { de: '{count}/{max}', en: '{count}/{max}' },
    keepOne: { de: 'Mindestens ein Wert muss bleiben', en: 'At least one value must remain' },
    customColors: { de: 'Eigene Farben', en: 'Custom colors' },
    addColor: { de: 'Farbe hinzufügen', en: 'Add color' },
    removeColor: { de: 'Farbe entfernen', en: 'Remove color' },
    pickColor: { de: 'Farbe wählen', en: 'Pick color' },
    syncedHint: { de: 'Farben & Prozentwerte werden in deinem Account gespeichert.', en: 'Colors & percentages are saved to your account.' },
    resourceColorHint: { de: 'Ressourcen mit eigener Farbe malen immer in ihrer Farbe (Farbpunkt vor dem Namen); die Leiste zeigt sie beim Überfahren der Zeile.', en: 'Resources with their own color always paint in it (color dot before the name); the bar shows it while you hover the row.' },
  },

  // Share Modal
  share: {
    title: { de: 'Projekt teilen', en: 'Share Project' },
    description: { de: 'Wähle Benutzer aus, mit denen du dieses Projekt teilen möchtest.', en: 'Select users to share this project with.' },
    readPermission: { de: 'Lesen', en: 'View' },
    editPermission: { de: 'Bearbeiten', en: 'Edit' },
    permissionDesc: { de: 'Du kannst {read} (nur ansehen) oder {edit} (ändern) vergeben.', en: 'You can grant {read} (view only) or {edit} (modify) access.' },
    searchUsers: { de: 'Benutzer suchen...', en: 'Search users...' },
    notSharedYet: { de: 'Noch mit niemandem geteilt', en: 'Not shared with anyone yet' },
    sharedWith: { de: 'Mit {count} {userWord} geteilt', en: 'Shared with {count} {userWord}' },
    noUsersFound: { de: 'Keine Benutzer gefunden', en: 'No users found' },
    noOtherUsers: { de: 'Keine anderen Benutzer vorhanden', en: 'No other users available' },
    readOnlyTitle: { de: 'Nur Lesen', en: 'View Only' },
    editTitle: { de: 'Bearbeiten', en: 'Edit' },
    removeAccess: { de: 'Zugriff entfernen', en: 'Remove access' },
    grantReadAccess: { de: 'Lesezugriff geben', en: 'Grant view access' },
    grantEditAccess: { de: 'Bearbeitungszugriff geben', en: 'Grant edit access' },
    loadError: { de: 'Fehler beim Laden', en: 'Error loading' },
    saveError: { de: 'Fehler beim Speichern', en: 'Error saving' },
    removeError: { de: 'Fehler beim Entfernen', en: 'Error removing' },
    tabUsers: { de: 'Benutzer', en: 'Users' },
    tabLink: { de: 'Öffentlicher Link', en: 'Public link' },
    linkDescription: {
      de: 'Erzeuge einen sicheren Link, mit dem jede Person das Projekt nur ansehen kann — ohne Login.',
      en: 'Create a secure link that lets anyone view this project without logging in.',
    },
    publicLink: { de: 'Öffentlicher Ansichtslink', en: 'Public view link' },
    linkActive: { de: 'Link ist aktiv (nur Lesen)', en: 'Link is active (view only)' },
    linkInactive: { de: 'Kein öffentlicher Link aktiv', en: 'No public link active' },
    enableLink: { de: 'Link aktivieren', en: 'Enable link' },
    disableLink: { de: 'Link deaktivieren', en: 'Disable link' },
    copyLink: { de: 'Kopieren', en: 'Copy' },
    copied: { de: 'Kopiert', en: 'Copied' },
    regenerateLink: { de: 'Neuen Link erzeugen', en: 'Regenerate link' },
    regenerateConfirm: {
      de: 'Alten Link ungültig machen und einen neuen erzeugen?',
      en: 'Invalidate the old link and create a new one?',
    },
    linkHint: {
      de: 'Der Link ist lang und schwer zu erraten. Wer ihn hat, kann das Projekt nur lesen.',
      en: 'The link is long and hard to guess. Anyone with it can view the project read-only.',
    },
    linkError: { de: 'Fehler beim Aktualisieren des Links', en: 'Failed to update share link' },
    copyError: { de: 'Kopieren fehlgeschlagen', en: 'Failed to copy' },
    sharedViewBanner: { de: 'Geteilte Ansicht (nur Lesen)', en: 'Shared view (read only)' },
    sharedLoadError: { de: 'Dieser Share-Link ist ungültig oder wurde deaktiviert.', en: 'This share link is invalid or has been disabled.' },
    tabExport: { de: 'Export', en: 'Export' },
    exportTitle: { de: 'Projekt exportieren', en: 'Export project' },
    exportDescription: {
      de: 'Lade alle Daten des Projekts herunter — über den gesamten Projektzeitraum, unabhängig von der aktuellen Ansicht.',
      en: 'Download all project data — across the whole project period, regardless of the current view.',
    },
    exportCsv: { de: 'CSV-Datei', en: 'CSV file' },
    exportCsvHint: {
      de: 'Eine Zeile pro Belegung inkl. Custom-Spalten · Excel-kompatibel (Semikolon, UTF-8)',
      en: 'One row per allocation incl. custom columns · Excel-compatible (semicolon, UTF-8)',
    },
    download: { de: 'Herunterladen', en: 'Download' },
    exportError: { de: 'Export fehlgeschlagen', en: 'Export failed' },
    csvTaskId: { de: 'ID', en: 'ID' },
    csvTask: { de: 'Aufgabe', en: 'Task' },
    csvParentTaskId: { de: 'Übergeordnete Aufgabe (ID)', en: 'Parent task (ID)' },
    csvResource: { de: 'Ressource', en: 'Resource' },
    csvSlot: { de: 'Zeitslot', en: 'Time slot' },
    csvDate: { de: 'Datum', en: 'Date' },
    csvPercentage: { de: 'Prozent', en: 'Percent' },
    csvColor: { de: 'Farbe', en: 'Color' },
    csvTaskSuffix: { de: 'Aufgabe', en: 'Task' },
    csvResourceSuffix: { de: 'Ressource', en: 'Resource' },
  },

  // Date Picker
  datePicker: {
    selectDate: { de: 'Datum wählen', en: 'Select date' },
    prevYear: { de: 'Vorheriges Jahr', en: 'Previous year' },
    nextYear: { de: 'Nächstes Jahr', en: 'Next year' },
    prevMonth: { de: 'Vorheriger Monat', en: 'Previous month' },
    nextMonth: { de: 'Nächster Monat', en: 'Next month' },
    today: { de: 'Heute', en: 'Today' },
    close: { de: 'Schließen', en: 'Close' },
    // Weekdays (short)
    mon: { de: 'Mo', en: 'Mo' },
    tue: { de: 'Di', en: 'Tu' },
    wed: { de: 'Mi', en: 'We' },
    thu: { de: 'Do', en: 'Th' },
    fri: { de: 'Fr', en: 'Fr' },
    sat: { de: 'Sa', en: 'Sa' },
    sun: { de: 'So', en: 'Su' },
  },

  // Document metadata. English is the source language.
  meta: {
    title: { de: 'Planvas – Ressourcenplanung', en: 'Planvas – Resource Planning' },
    description: { de: 'Visuelles Werkzeug zur Ressourcen- und Projektplanung', en: 'Visual tool for resource and project planning' },
  },

  // Canonical error messages. Code throws the English string; the UI translates it.
  errors: {
    invalidShareLink: { de: 'Ungültiger Freigabe-Link', en: 'Invalid share link' },
    shareLinkDisabled: { de: 'Freigabe-Link ungültig oder deaktiviert', en: 'Share link is invalid or has been disabled' },
    notAuthenticated: { de: 'Nicht angemeldet', en: 'Not authenticated' },
    noProjectPermission: {
      de: 'Keine Berechtigung für dieses Projekt. Bitte den Projektbesitzer um Freigabe bitten.',
      en: 'You do not have permission for this project. Please ask the project owner for access.',
    },
    userAlreadyExists: { de: 'Ein Benutzer existiert bereits. Bitte melde dich an.', en: 'A user already exists. Please sign in.' },
    emailInUse: { de: 'Diese E-Mail-Adresse wird bereits verwendet. Bitte melde dich an.', en: 'This email address is already in use. Please sign in.' },
    loadFailed: { de: 'Fehler beim Laden', en: 'Failed to load' },
    createFailed: { de: 'Fehler beim Erstellen', en: 'Failed to create' },
    updateFailed: { de: 'Fehler beim Aktualisieren', en: 'Failed to update' },
    deleteFailed: { de: 'Fehler beim Löschen', en: 'Failed to delete' },
    saveFailed: { de: 'Fehler beim Speichern', en: 'Failed to save' },
    liveSyncFailed: { de: 'Live-Sync konnte nicht aktiviert werden', en: 'Live sync could not be enabled' },
  },
} as const

// Type for translation keys
export type TranslationKeys = typeof translations

// Helper to get a translation
export function t(
  category: keyof TranslationKeys,
  key: string,
  lang: Language
): string {
  const categoryTranslations = translations[category] as Record<string, Record<Language, string>>
  const translation = categoryTranslations?.[key]
  if (!translation) {
    console.warn(`Missing translation: ${category}.${key}`)
    return key
  }
  return translation[lang] || translation.en || key
}

export type ErrorKey = keyof typeof translations.errors

/** English source text for an application error. Throw this; translate at the UI. */
export function errorText(key: ErrorKey): string {
  return translations.errors[key].en
}

const errorKeyByEnglish = new Map<string, ErrorKey>(
  (Object.keys(translations.errors) as ErrorKey[]).map((key) => [translations.errors[key].en, key])
)

/** Translate a known English error message. Unknown text is returned unchanged. */
export function translateErrorMessage(
  message: string,
  translate: (category: keyof TranslationKeys, key: string) => string
): string {
  const key = errorKeyByEnglish.get(message)
  return key ? translate('errors', key) : message
}

// Locale string for date formatting. English is the fallback.
export function getDateLocaleString(lang: Language): string {
  return lang === 'de' ? 'de-DE' : 'en-US'
}
