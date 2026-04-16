const Terms = () => {
  return (
    <div className="min-h-screen bg-black text-white px-6 py-28">
      <div className="max-w-4xl mx-auto">

        <h1 className="text-5xl font-bold mb-10">Terms of Use</h1>

        <p className="text-lg text-gray-300 mb-8 leading-relaxed">
          Welcome to Space Debris Tracker. By accessing or using this platform,
          you agree to comply with these Terms of Use. Please read them carefully.
        </p>

        <h2 className="text-3xl font-semibold mt-12 mb-5">1. Purpose of the Platform</h2>
        <p className="text-lg text-gray-400 leading-relaxed mb-8">
          Space Debris Tracker is an educational and research-focused platform designed
          to visualize orbital debris, simulate collision risks, and promote awareness
          of sustainable space practices. The system is not intended for real-time
          satellite operations or mission-critical decision-making.
        </p>

        <h2 className="text-3xl font-semibold mt-12 mb-5">2. No Operational Use</h2>
        <p className="text-lg text-gray-400 leading-relaxed mb-8">
          All visualizations, predictions, and simulated collision avoidance maneuvers
          are simplified and intended only for learning and awareness. They must not be
          used for actual satellite navigation, mission planning, or safety decisions.
        </p>

        <h2 className="text-3xl font-semibold mt-12 mb-5">3. User Responsibilities</h2>
        <p className="text-lg text-gray-400 leading-relaxed mb-8">
          Users agree to use the platform responsibly and not attempt to gain unauthorized
          access, disrupt services, or misuse system resources for illegal or harmful
          activities.
        </p>

        <h2 className="text-3xl font-semibold mt-12 mb-5">4. Intellectual Property</h2>
        <p className="text-lg text-gray-400 leading-relaxed mb-8">
          All system components, visualizations, datasets, and educational materials
          are part of an academic project. They may not be reproduced, distributed,
          or used commercially without permission.
        </p>

        <h2 className="text-3xl font-semibold mt-12 mb-5">5. Data and Accuracy Disclaimer</h2>
        <p className="text-lg text-gray-400 leading-relaxed mb-8">
          The platform uses publicly available datasets and machine learning models
          to simulate predictions. While efforts are made to ensure reasonable accuracy,
          the system does not guarantee precision or real-world applicability.
        </p>

        <h2 className="text-3xl font-semibold mt-12 mb-5">6. Limitation of Liability</h2>
        <p className="text-lg text-gray-400 leading-relaxed mb-8">
          The creators and contributors of Space Debris Tracker shall not be held liable
          for any damages, losses, or decisions made based on the information provided
          by this platform.
        </p>

        <h2 className="text-3xl font-semibold mt-12 mb-5">7. Modifications to the Platform</h2>
        <p className="text-lg text-gray-400 leading-relaxed mb-8">
          The platform may be updated, modified, or discontinued at any time as part of
          ongoing research and development efforts.
        </p>

        <h2 className="text-3xl font-semibold mt-12 mb-5">8. Changes to Terms</h2>
        <p className="text-lg text-gray-400 leading-relaxed mb-8">
          These Terms of Use may be updated periodically. Continued use of the platform
          indicates acceptance of the revised terms.
        </p>

        {/* <h2 className="text-3xl font-semibold mt-12 mb-5">9. Contact</h2>
        <p className="text-lg text-gray-400 leading-relaxed">
          For questions regarding these Terms of Use, please contact us at{" "}
          <span className="text-white font-medium">termsSpacedebris@email.com</span>.
        </p> */}

        {/* <p className="mt-20 text-sm text-gray-500">
          Last updated: 2025
        </p> */}

      </div>
    </div>
  );
};

export default Terms;
