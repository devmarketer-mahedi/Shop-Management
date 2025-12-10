# DEV Shop Management

A production-ready POS and Shop Management System built with React, Tailwind CSS, and Firebase.

## Features

- **Dashboard**: Real-time sales stats, due tracking, and low stock alerts.
- **POS (Point of Sale)**: Product grid, cart management, and checkout with due calculation.
- **Inventory**: Manage products, stock levels, and pricing.
- **Due Management**: Track and settle customer dues (Khata).
- **Responsive Design**: Mobile-first layout with sticky bottom nav and desktop sidebar.

## Prerequisites

- Node.js (v18 or higher)
- A Firebase Project

## Setup Instructions

1.  **Install Dependencies**

    ```bash
    npm install
    ```

2.  **Configure Firebase**

    - Open `src/firebaseConfig.js`.
    - Replace the placeholder values (`YOUR_API_KEY`, etc.) with your actual Firebase project configuration.
    - Ensure you have enabled **Firestore Database** in your Firebase Console.
    - **Firestore Rules**: For development, you can start with test mode (allow read/write), but secure them for production.

3.  **Run Locally**

    ```bash
    npm run dev
    ```

    The app will be available at `http://localhost:5173`.

4.  **Build for Production**
    ```bash
    npm run build
    ```

## Default Credentials

- **Email**: `DEVMARKETER@SHOP.COM`
- **Password**: `DEVMARKETER@SHOP.COM`

## Technologies

- React.js (Vite)
- Tailwind CSS (v4)
- Firebase Firestore
- Lucide React (Icons)
- React Router DOM

## Source Code

View the source code on GitHub: [**devmarketer-mahedi/corporate-website**](https://github.com/devmarketer-mahedi/corporate-website)

## 🔗 Connect With Us

- **Portfolio**: [devmarketer-mahedi.github.io/portfolio](https://devmarketer-mahedi.github.io/portfolio/)
- **LinkedIn**: [devmarketer-mahedi](https://www.linkedin.com/in/devmarketer-mahedi/)
- **Fiverr**: [pro_devmarketer](https://www.fiverr.com/pro_devmarketer/)
- **Upwork**: [DevMarketer on Upwork](https://www.upwork.com/freelancers/~019efcc32bd571860f)
