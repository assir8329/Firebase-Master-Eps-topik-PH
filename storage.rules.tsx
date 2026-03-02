rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {

    function isAuthenticated() {
      return request.auth != null;
    }

    function isAdmin() {
      return isAuthenticated() &&
        firestore.exists(/databases/(default)/documents/users/$(request.auth.uid)) &&
        firestore.get(/databases/(default)/documents/users/$(request.auth.uid)).data.role == "admin";
    }

    /* =========================
       RECEIPTS FOLDER
    ========================= */
    match /receipts/{fileName} {

      // Only authenticated users can upload images (max 2MB)
      allow write: if isAuthenticated()
        && request.resource.size < 2 * 1024 * 1024
        && request.resource.contentType.matches("image/.*");

      // Only admin can read receipts
      allow read: if isAdmin();
    }

    /* =========================
       DEFAULT DENY
    ========================= */
    match /{allPaths=**} {
      allow read, write: if false;
    }

  }
}