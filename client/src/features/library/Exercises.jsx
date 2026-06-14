import { Link } from "react-router-dom";

export default function Exercises() {
  const exercises = [
    {
      id: "chin-tucks",
      name: "Chin Tucks (Exercise)",
      tag: "Forward Head Posture (FHP) & Text Neck",
      benefit: "Strengthens deep cervical flexors and aligns the head directly over the shoulders.",
      symptoms: "Neck stiffness, tension headaches, shoulder blades pinching.",
      steps: [
        "Sit or stand completely straight with your shoulders relaxed.",
        "Look straight ahead and gently pull your chin backwards, as if creating a double chin.",
        "Ensure your head does not tilt up or down—keep your eyes parallel to the floor.",
        "Hold the contracted position for 3 to 5 seconds.",
        "Relax and repeat for 3 sets of 10 repetitions."
      ],
      linkName: "Chin Tucks"
    },
    {
      id: "doorway-stretch",
      name: "Doorway Pec Stretch (Stretch)",
      tag: "Rounded Shoulders & Tight Chest",
      benefit: "Opens up the pectoral muscles and expands the chest to counteract hunching.",
      symptoms: "Slouched shoulders, hunched upper back, tight chest muscles.",
      steps: [
        "Stand inside an open doorway or next to a wall corner.",
        "Bend your elbows to 90 degrees and place your forearms flat against the door frame.",
        "Slowly step one foot forward until you feel a gentle stretch across your chest and shoulders.",
        "Keep your spine tall and head aligned—do not lean forward at the waist.",
        "Hold the stretch for 20 to 30 seconds. Repeat 3 times."
      ],
      linkName: "Doorway Pec Stretch"
    },
    {
      id: "upper-trap-stretch",
      name: "Upper Trapezius Stretch (Stretch)",
      tag: "Shoulder Stiffness & Neck Strain",
      benefit: "Elongates the upper trapezius muscle to relieve accumulated tension and neck strain.",
      symptoms: "High shoulders, tight upper neck, stress-induced neck knots.",
      steps: [
        "Sit comfortably on a chair with a straight, erect spine.",
        "Place your right hand on the side of your head above your left ear.",
        "Gently guide your right ear down toward your right shoulder until a mild stretch is felt on the left side.",
        "Keep your left shoulder depressed (you can sit on your left hand to hold it down).",
        "Hold for 20 seconds. Return to center and switch sides."
      ],
      linkName: "Upper Trapezius Stretch"
    },
    {
      id: "levator-scapulae-stretch",
      name: "Levator Scapulae Stretch (Stretch)",
      tag: "Cervical Stiffness & Stiff Neck",
      benefit: "Targets the levator scapulae muscle to eliminate deep neck stiffness and release neck curvature.",
      symptoms: "Inability to turn head smoothly, sharp neck stiffness.",
      steps: [
        "Sit upright and raise your right elbow, placing your hand on your shoulder blade or neck.",
        "Turn your head 45 degrees to the right (looking down toward your armpit).",
        "Place your left hand on the back of your head and gently pull downwards.",
        "Feel the stretch along the back and side of your neck down to the shoulder blade.",
        "Hold for 20 seconds, then switch sides."
      ],
      linkName: "Levator Scapulae Stretch"
    },
    {
      id: "thoracic-extension",
      name: "Thoracic Extension (Exercise)",
      tag: "Kyphosis & Hunched Back",
      benefit: "Mobilizes the thoracic spine, reversing the flexed hunching caused by desk work.",
      symptoms: "Upper back ache, inability to sit straight, rounded thoracic spine.",
      steps: [
        "Sit tall on a chair with your hands placed behind your head.",
        "Gently arch your upper back over the top of the chair's backrest.",
        "Support your neck with your hands—do not pull on your neck or tilt your chin up excessively.",
        "Hold the arched extension for 3 to 5 seconds.",
        "Slowly return to the starting position and repeat 10 times."
      ],
      linkName: "Thoracic Extension"
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950 py-12 px-4 sm:px-6 lg:px-8 transition-colors duration-200">
      <article className="max-w-3xl mx-auto bg-white dark:bg-slate-900 rounded-3xl border border-gray-100 dark:border-slate-800 shadow-sm p-6 sm:p-10 text-left">
        {/* Header */}
        <header className="border-b border-gray-100 dark:border-slate-800 pb-8 mb-8">
          <span className="text-xs font-extrabold text-blue-600 dark:text-blue-400 uppercase tracking-widest">
            Clinical Posture AI
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-slate-100 mt-2 tracking-tight">
            Fix Slouching Online: Top Posture-Correction Exercises
          </h1>
          <p className="mt-4 text-gray-600 dark:text-slate-400 leading-relaxed text-base sm:text-lg">
            Are you struggling with chronic neck stiffness, rounded shoulders, or lower back aches? Modern desk lifestyles lead to severe postural deviations. This guide explains how to fix slouching online with step-by-step corrective exercises designed to rebuild structural alignment.
          </p>
        </header>

        {/* CTA Banner */}
        <section className="mb-10 p-6 bg-blue-50/50 dark:bg-slate-800 border border-blue-100 dark:border-slate-700 rounded-2xl flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="text-left">
            <h3 className="text-lg font-bold text-blue-900 dark:text-blue-300">Unsure of your posture alignment?</h3>
            <p className="text-sm text-blue-700 dark:text-slate-300 mt-1">
              Use our Free AI Posture Checker to scan your spine alignment instantly.
            </p>
          </div>
          <Link
            to="/"
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-xl shadow-sm transition-all whitespace-nowrap"
          >
            Start Free AI Scan ➔
          </Link>
        </section>

        {/* Introduction */}
        <section className="space-y-4 text-gray-700 dark:text-slate-300 mb-10 leading-relaxed text-sm sm:text-base">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-slate-100">
            Why Posture-Correction Exercises Matter
          </h2>
          <p>
            When we sit hunched over a laptop or look down at a phone screen, our muscles adapt to these positions. The chest muscles become hyper-tight, while the upper back muscles over-stretch and weaken. Over time, this imbalance solidifies into <strong>Forward Head Posture (Text Neck)</strong> or <strong>Thoracic Kyphosis</strong>.
          </p>
          <p>
            To reverse this, we must stretch the tight muscles (like the chest and upper neck) while strengthening the weakened, lengthened muscles (like the deep neck flexors and middle trapezius). Consistent daily practice of the exercises detailed below will help you restore neutral alignment.
          </p>
        </section>

        {/* Exercises List */}
        <section className="space-y-12">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-slate-100 border-b border-gray-100 dark:border-slate-800 pb-3">
            Physiotherapist-Approved Corrective Exercises
          </h2>

          {exercises.map((ex, idx) => (
            <article key={ex.id} className="space-y-4 border-l-4 border-blue-500 pl-4 sm:pl-6 py-1">
              <span className="text-xs font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-slate-800 px-2.5 py-1 rounded-md">
                Step {idx + 1}: {ex.tag}
              </span>
              <h3 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-slate-100 mt-1">
                {ex.name}
              </h3>
              
              <div className="grid gap-3 text-sm text-gray-600 dark:text-slate-400">
                <p><strong>Primary Benefit:</strong> {ex.benefit}</p>
                <p><strong>Common Symptoms:</strong> {ex.symptoms}</p>
              </div>

              <div className="space-y-2">
                <h4 className="font-bold text-gray-800 dark:text-slate-200 text-sm">Execution Guide:</h4>
                <ol className="list-decimal list-inside space-y-1.5 text-sm text-gray-600 dark:text-slate-400">
                  {ex.steps.map((step, sIdx) => (
                    <li key={sIdx} className="pl-1 leading-relaxed">{step}</li>
                  ))}
                </ol>
              </div>

              <div className="pt-2">
                <Link
                  to={`/library?category=${ex.id === "chin-tucks" || ex.id === "thoracic-extension" ? "Exercise" : "Stretch"}&open=${encodeURIComponent(ex.linkName)}`}
                  target="exercise_library"
                  className="inline-flex items-center gap-1 text-sm font-bold text-blue-600 dark:text-blue-400 hover:underline"
                >
                  View Interactive GIF Demonstration ➔
                </Link>
              </div>
            </article>
          ))}
        </section>

        {/* Final CTA */}
        <footer className="border-t border-gray-100 dark:border-slate-800 pt-8 mt-12 text-center space-y-4">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-slate-100">
            Fix Slouching Instantly with Custom Routine Plans
          </h2>
          <p className="text-sm sm:text-base text-gray-600 dark:text-slate-400 max-w-xl mx-auto leading-relaxed">
            Every spine alignment is unique. Stretches that fix forward head posture might not address hunched shoulders or lower back issues. Check your alignment now and let our AI create a custom Corrective Action Plan.
          </p>
          <div>
            <Link
              to="/"
              className="inline-block px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-md transition-all transform hover:-translate-y-0.5"
            >
              Analyze Your Posture Now (Free)
            </Link>
          </div>
        </footer>
      </article>
    </div>
  );
}
