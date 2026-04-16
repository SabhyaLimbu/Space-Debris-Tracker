const Privacy = () => {
  return (
    <div className="min-h-screen bg-black text-white px-6 py-28">
      <div className="max-w-4xl mx-auto">

        <h1 className="text-5xl font-bold mb-10">Privacy Policy</h1>

        <p className="text-lg text-gray-300 mb-8 leading-relaxed">
          This Privacy Policy explains how the <strong>Space Debris Tracker</strong> platform
          collects, uses, and safeguards information when you use our educational and
          research-based system. Your privacy matters to us, and we are committed to
          protecting any data you share while using this platform.
        </p>

        <h2 className="text-3xl font-semibold mt-12 mb-5">1. Purpose of the Platform</h2>
        <p className="text-lg text-gray-400 leading-relaxed mb-8">
          Space Debris Tracker is an academic and research-oriented platform developed
          to visualize orbital debris, simulate collision risk predictions, and promote
          awareness of sustainable space practices. This platform is not intended for
          operational satellite tracking, real-time monitoring, or mission-critical
          decision-making.
        </p>

        <h2 className="text-3xl font-semibold mt-12 mb-5">2. Information We Collect</h2>
        <p className="text-lg text-gray-400 leading-relaxed mb-6">
          When users create an account or log in, we may collect basic information such as:
        </p>
        <ul className="list-disc list-inside text-lg text-gray-400 space-y-3 mb-8">
          <li>Username</li>
          <li>Email address</li>
          <li>Authentication credentials</li>
        </ul>
        <p className="text-lg text-gray-400 leading-relaxed mb-8">
          We do not collect sensitive personal information such as financial data,
          biometric data, or precise location tracking.
        </p>

        <h2 className="text-3xl font-semibold mt-12 mb-5">3. How We Use Your Information</h2>
        <p className="text-lg text-gray-400 leading-relaxed mb-6">
          Your information is used only for the following purposes:
        </p>
        <ul className="list-disc list-inside text-lg text-gray-400 space-y-3 mb-8">
          <li>Providing secure access to platform features</li>
          <li>Storing user-specific simulation or prediction results</li>
          <li>Improving system performance and user experience</li>
          <li>Ensuring platform security and preventing misuse</li>
        </ul>

        <h2 className="text-3xl font-semibold mt-12 mb-5">4. Data Sources Used in the Platform</h2>
        <p className="text-lg text-gray-400 leading-relaxed mb-8">
          The orbital and debris datasets used in this platform are derived from publicly
          available sources for research and educational purposes. No real-time tracking
          data from government or commercial space surveillance networks is integrated
          into this system.
        </p>

        <h2 className="text-3xl font-semibold mt-12 mb-5">5. Third-Party Services</h2>
        <p className="text-lg text-gray-400 leading-relaxed mb-8">
          We may use trusted third-party services for hosting, authentication, or analytics.
          These providers operate under their own privacy policies, and we encourage users
          to review those policies where applicable.
        </p>

        <h2 className="text-3xl font-semibold mt-12 mb-5">6. Data Protection and Security</h2>
        <p className="text-lg text-gray-400 leading-relaxed mb-8">
          We follow standard security practices to protect user information from unauthorized
          access or misuse. However, as this is a research and educational system, no digital
          platform can guarantee absolute security.
        </p>

        <h2 className="text-3xl font-semibold mt-12 mb-5">7. Educational and Research Disclaimer</h2>
        <p className="text-lg text-gray-400 leading-relaxed mb-8">
          All orbital simulations, collision predictions, and avoidance maneuvers shown on
          this platform are simplified representations created for learning and awareness.
          They should not be used for real-world satellite operations, navigation, or mission
          planning.
        </p>

        <h2 className="text-3xl font-semibold mt-12 mb-5">8. Changes to This Policy</h2>
        <p className="text-lg text-gray-400 leading-relaxed mb-8">
          This Privacy Policy may be updated as the platform evolves. Any updates will be
          posted on this page with a revised date.
        </p>

        <h2 className="text-3xl font-semibold mt-12 mb-5">9. Contact Information</h2>
        <p className="text-lg text-gray-400 leading-relaxed">
          If you have questions about this Privacy Policy, please contact us at{" "}
          <span className="text-white font-medium">your@email.com</span>.
        </p>

      </div>
    </div>
  );
};

export default Privacy;
