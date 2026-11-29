
import { Sun, Moon, Monitor, Check } from "lucide-react";

function Settings({ theme, setTheme }) {
  const themes = [
    {
      id: "light",
      name: "Light Mode",
      description: "Clean and bright appearance",
      icon: Sun,
    },
    {
      id: "dark",
      name: "Dark Mode",
      description: "Comfortable for low-light environments",
      icon: Moon,
    },
    {
      id: "system",
      name: "System Default",
      description: "Follow your device preference",
      icon: Monitor,
    },
  ];

  return (
    <section className="content settings-page">
      <div className="section-heading">
        <div>
          <span className="section-kicker">PREFERENCES</span>
          <h2>Settings</h2>
          <p>Customize your SmartLearn AI experience.</p>
        </div>
      </div>

      <div className="settings-section">
        <h3>Appearance</h3>
        <p>Choose how SmartLearn AI looks on your device.</p>

        <div className="theme-options">
          {themes.map((item) => {
            const Icon = item.icon;
            const selected = theme === item.id;

            return (
              <button
                key={item.id}
                className={`theme-option ${selected ? "selected" : ""}`}
                onClick={() => setTheme(item.id)}
              >
                <Icon size={22} />

                <div>
                  <strong>{item.name}</strong>
                  <small>{item.description}</small>
                </div>

                {selected && <Check size={19} />}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default Settings;
