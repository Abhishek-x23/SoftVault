## Run Locally

### Prerequisites

Make sure you have **Node.js** installed (v16 or above recommended).

---

### Setup

1. **Clone the repository**

   ```bash
   git clone https://github.com/Abhishek-x23/SoftVault.git
   cd SoftVault
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Configure environment variables**

   Create a `.env` file in the root directory and add:

   ```bash
   VITE_FIREBASE_API_KEY=your_firebase_api_key
   VITE_GEMINI_API_KEY=your_gemini_api_key
   ```

   > You can refer to `.env.example` for the required format.

4. **Run the development server**

   ```bash
   npm run dev
   ```

5. Open your browser and go to:

   ```
   http://localhost:3000
   ```

   (or the port shown in your terminal)

---

### Notes

* Make sure your Firebase project is properly configured.
* Add `localhost` to **Authorized Domains** in Firebase Authentication settings.
* Never commit your `.env` file.
