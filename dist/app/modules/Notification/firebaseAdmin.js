"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const firebase_admin_1 = __importDefault(require("firebase-admin"));
try {
    firebase_admin_1.default.initializeApp({
        credential: firebase_admin_1.default.credential.cert({
            projectId: process.env.FIREBASE_PROJECT_ID || 'notification-93f29',
            clientEmail: process.env.FIREBASE_CLIENT_EMAIL || 'firebase-adminsdk-fbsvc@notification-93f29.iam.gserviceaccount.com',
            privateKey: process.env.FIREBASE_PRIVATE_KEY || "-----BEGIN PRIVATE KEY-----\nMIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQC6HsgskAb4/TZ5\nZ6JsApDSFCvQ3ucB9uCcz2CAw+NcuCi650MtyZim399HDVSzy5Q+3tmppt8ZJeWR\nxThcMqZVdDB9oFxAHI+eMXt+XtkACFh8KTSrs8iVGxMrwnIhzfIMA8L5DYNPDKfU\nYpzndI7gFMnwI8Llo/qEC5ARnOJcRoZGIaG+z8BzNC859aRrw7nLVYfleiPwtKNz\n3uDTHrFhrKa/nOo3GArOiTHS7GCtb/V85fn0TjVJ7MVeE0qwKcBoXIhPxvpIWOKk\nfpdcbCyCshNQzceoSi9hWFjc/HicHAo7chI1S0eX9O98SimsC5ZFL9pEce/W8vdg\ncO6mvFKrAgMBAAECggEABBAf9o5pAzkj3fVGim0T6Zd0eBQlntlbgJDWXnk9lrc+\ndwtitWEtP+yrMcs3X3rA5bkfr0sWm7SZalvlJb4apiA/NBQyxK4wRG0ixljJC+3N\nYLMq6dn8NaUS/2WN8Eb6qGB8pSCHuUthborTOgpFWYbv/ES2QHpv7D9ZtHNkTaIC\n7VH9avojh4/AfH5wCqC9hXHqM8xSk3tYSk+N669vJij0qpxGfNQrln8yUc4CE7iR\nhY832aYm8zbfN7UmH3rcEf8/ybNTY8EIXOxjdIxHpxtL1SMbM7a2Ju/kwacuQDi3\n7TF94AZuBkDOhvuI0pkmi2dfENhVg6zaq3vpgS7MAQKBgQDu8Fu+aVeVLaLfNY3s\nwftTnHn/oz3X70qL/FI7GnWNGOtJBgxa1QWUL5poguSuLd0KYnwhcZWZFZbRP9+H\ng+E+3xkSo7h0vIvYXPsc7WiarkVTNAFwRmBwUAq7uWOHaHX6+GHclBocbmIS6JK7\now4H7vH2lF3n3TACx79mZCWHKwKBgQDHaO8mcPxfdLJ3k/x/Z8s8R0tAnaNq0Vqf\n4Qf0HNylT6fPIS4RNqbJpdSie6HX4pb9kgzI2Pf3Vl2hWFnYxYQ7elrCkIomwSsF\nZXDNDfU3/l1urZHT5UTKOX8OMH3/3MAJ6N0UrBzCx3yIoiPIE5y5qO0LfhVHb+nm\n78qlK96igQKBgEIyq2hUrSQycZZfswNuNuBSUOaHZoHl1QR1kp63VOwThFRF7bRY\nomQM0D22Tf8Hy96trHBjlKvF9HPiu15DJmuRydOFMnx9JE18bUH1cG6ya5iCpwdh\nKCTVuDOMSEvioBU5LXu8OIO5/Uf50XVU1nVSOQ00y9OKT1vl1Vxb0J3jAoGAC+4y\nSLl/z/I6bz8SX0kFdtDJJs+HpG9sHZ6oDCnh5Z4TaygQCoWbivr58tK0xybOY9Nm\nImogw9KN/YY8seR3WdujLHrbWSA7g7IjApGwNy5nxqRp0iSobfTsrhumnjVF5BHj\nkEYP3nNy9vXEcEcEHHOH4yUi/sgqVV/JXwJ16oECgYEAx0Q9M1eCjSmhMf9ZXGyR\ndrSa8BcOwPNDUKNwtVOMztMBIDeDqvihn867ctCRYcnclX1/oiMrp82c5ab8WMDV\nUE1TlYFdbMa32yZcWqHDKGsTNAiGMHL5RwbHzTQ/lqOfuU5obEbYnWkhh60IrUSa\n2OxPBKLXKvbM0RN5CP9STyE=\n-----END PRIVATE KEY-----\n",
        }),
    });
    console.log('Firebase Admin SDK initialized successfully!');
}
catch (error) {
    console.error('Error initializing Firebase Admin SDK:', error.message);
}
exports.default = firebase_admin_1.default;
