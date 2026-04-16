const Security = () => {
  return (
    <div className="min-h-screen bg-black text-white px-6 py-28">
      <div className="max-w-4xl mx-auto">

        <h1 className="text-5xl font-bold mb-10">Security</h1>

        <p className="text-lg text-gray-400 leading-relaxed mb-8">
          The Space Debris Tracker platform is developed with security,
          reliability, and responsible data handling in mind. While this is a
          research and educational project, we implement best practices to
          protect users and system integrity.
        </p>

        <h2 className="text-2xl font-semibold mt-12 mb-4">Application Security</h2>
        <ul className="list-disc list-inside text-gray-400 space-y-2 mb-8">
          <li>Secure authentication mechanisms for user accounts</li>
          <li>Protection against common web vulnerabilities (XSS, CSRF, SQL Injection)</li>
          <li>Token-based session management</li>
          <li>Input validation on both frontend and backend</li>
        </ul>

        <h2 className="text-2xl font-semibold mt-12 mb-4">Data Protection</h2>
        <ul className="list-disc list-inside text-gray-400 space-y-2 mb-8">
          <li>No sensitive personal data is intentionally collected</li>
          <li>Privacy preferences are stored securely</li>
          <li>System logs are used only for performance and debugging</li>
          <li>Data is handled in accordance with educational research standards</li>
        </ul>

        <h2 className="text-2xl font-semibold mt-12 mb-4">Infrastructure Security</h2>
        <ul className="list-disc list-inside text-gray-400 space-y-2 mb-8">
          <li>Secure backend framework (Django)</li>
          <li>API access controlled via authentication tokens</li>
          <li>Regular dependency updates to reduce known vulnerabilities</li>
          <li>Frontend served over secure protocols in production environments</li>
        </ul>

        <h2 className="text-2xl font-semibold mt-12 mb-4">User Responsibilities</h2>
        <ul className="list-disc list-inside text-gray-400 space-y-2 mb-8">
          <li>Keep login credentials confidential</li>
          <li>Use strong passwords</li>
          <li>Report suspicious activity through our Vulnerability Disclosure page</li>
        </ul>

        <h2 className="text-2xl font-semibold mt-12 mb-4">Reporting Security Issues</h2>
        <p className="text-gray-400 leading-relaxed mb-8">
          If you discover a security issue, please follow our responsible
          disclosure process outlined in the Vulnerability Disclosure section.
        </p>

      </div>
    </div>
  );
};

export default Security;
