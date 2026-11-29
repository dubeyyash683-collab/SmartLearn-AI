
import {
  UserRound,
  FileText,
  ClipboardList,
  BarChart3,
  Clock,
  Award,
  BookOpen,
} from "lucide-react";

import "./Profile.css";

function Profile({ user, documents = [] }) {
  const stats = [
    {
      title: "Total Documents",
      value: documents.length,
      icon: FileText,
      color: "purple",
    },
    {
      title: "Quizzes Completed",
      value: "—",
      icon: ClipboardList,
      color: "blue",
    },
    {
      title: "Average Score",
      value: "—",
      icon: BarChart3,
      color: "green",
    },
    {
      title: "Study Sessions",
      value: "—",
      icon: Clock,
      color: "orange",
    },
  ];

  return (
    <section className="profile-page">

      {/* Profile Header */}
      <div className="profile-cover">
        <div className="profile-details">
          <div className="profile-avatar">
            <UserRound size={38} />
          </div>

          <div className="profile-user-info">
            <h1>{user?.name || "Student"}</h1>
            <p>{user?.email || "Email unavailable"}</p>
            <span>{user?.role || "Student"}</span>
          </div>

          <button className="edit-profile-btn">
            Edit Profile
          </button>
        </div>
      </div>

      {/* Learning Overview */}
      <div className="profile-section-heading">
        <div>
          <h2>Learning Overview</h2>
          <p>Track your learning progress and activity.</p>
        </div>
      </div>

      {/* Statistics */}
      <div className="profile-stats-grid">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div className="profile-stat-card" key={item.title}>
              <div className={`profile-stat-icon ${item.color}`}>
                <Icon size={22} />
              </div>

              <h2>{item.value}</h2>
              <p>{item.title}</p>
            </div>
          );
        })}
      </div>

      {/* Learning Activity */}
      <div className="profile-bottom-grid">

        <div className="profile-info-card">
          <h3>
            <BookOpen size={19} />
            Learning Activity
          </h3>

          <p>
            Your uploaded study materials will appear in your
            learning activity.
          </p>

          <div className="activity-count">
            <FileText size={20} />
            <span>{documents.length} Documents Uploaded</span>
          </div>
        </div>

        <div className="profile-info-card">
          <h3>
            <Award size={19} />
            Achievements
          </h3>

          <p>
            Your badges and achievements will appear here
            as you complete learning activities.
          </p>
        </div>

      </div>
    </section>
  );
}

export default Profile;
