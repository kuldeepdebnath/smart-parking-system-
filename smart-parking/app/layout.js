import './globals.css';

export const metadata = {
  title: 'Smart Parking Dashboard',
  description: 'Real-time IoT MySQL Parking Application',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
