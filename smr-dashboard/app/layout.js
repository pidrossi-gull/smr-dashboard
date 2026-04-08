export const metadata = {
  title: 'SMR Rovereto — Gestione Impianti e Manutenzione',
  description: 'Building Systems Maintenance Manager — Società Multiservizi Rovereto',
}

export default function RootLayout({ children }) {
  return (
    <html lang="it">
      <body style={{ margin: 0, padding: 0 }}>{children}</body>
    </html>
  )
}
