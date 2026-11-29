import {
  LayoutDashboard,
  FileText,
  Bot,
  ClipboardList,
  BarChart3,
  Settings,
  Search,
  Bell,
  Upload,
  BookOpen,
  Sparkles,
  ArrowUpRight,
  Menu,
  X,
  CheckCircle2,
  Clock3,
  ChevronDown,
  Layers3,
  GraduationCap,
  FileCheck2,
  RefreshCw,
} from "lucide-react";

import { useState, useEffect, useRef } from "react";
import Documents from "./pages/Documents";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Profile from "./pages/Profile";
import "./App.css";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

const API_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "https://smartlearn-ai-production-6cc756de.up.railway.app";
function formatFileSize(bytes) {
  if (!bytes) {
    return "0 KB";
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate(date) {
  if (!date) {
    return "Date unavailable";
  }

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};


function parseLearningPath(raw) {
  let parsed = raw;

  if (typeof parsed === "string") {
    const cleaned = parsed
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/, "")
      .replace(/\s*```$/, "")
      .trim();

    try {
      parsed = JSON.parse(cleaned);
    } catch {
      const start = cleaned.indexOf("{");
      const end = cleaned.lastIndexOf("}");

      if (start === -1 || end === -1) {
        throw new Error("Invalid learning path format.");
      }

      parsed = JSON.parse(cleaned.substring(start, end + 1));
    }
  }

  for (let i = 0; i < 4; i++) {
    if (Array.isArray(parsed)) {
      return parsed;
    }

    if (!parsed || typeof parsed !== "object") {
      break;
    }

    parsed =
      parsed.learning_path ||
      parsed.learningPath ||
      parsed.topics ||
      parsed.modules ||
      parsed;
  }

  if (Array.isArray(parsed)) {
    return parsed;
  }

  throw new Error("No topics found in AI learning path.");
}

function getTopicTitle(topic) {
  return (
    topic.main_topic ||
    topic.topic ||
    topic.title ||
    topic.name ||
    "Untitled Topic"
  );
}

function getSubtopicTitle(subtopic) {
  if (typeof subtopic === "string") {
    return subtopic;
  }

  return (
    subtopic?.title ||
    subtopic?.name ||
    subtopic?.subtopic ||
    "Untitled Subtopic"
  );
}

function getDifficultyClass(difficulty) {
  const value = String(difficulty || "").toLowerCase();

  if (value.includes("easy") || value.includes("beginner")) {
    return "difficulty-easy";
  }

  if (value.includes("medium") || value.includes("intermediate")) {
    return "difficulty-medium";
  }

  if (
    value.includes("hard") ||
    value.includes("advanced") ||
    value.includes("difficult")
  ) {
    return "difficulty-hard";
  }

  return "difficulty-default";
}

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [loggedInUser, setLoggedInUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [showRegister, setShowRegister] = useState(false);

  const [documents, setDocuments] = useState([]);
  const [documentsLoading, setDocumentsLoading] = useState(false);
  const [documentsError, setDocumentsError] = useState("");

  const [uploading, setUploading] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [extractedDocument, setExtractedDocument] = useState(null);
  const [extractionError, setExtractionError] = useState("");

  const [generatingLearningPath, setGeneratingLearningPath] = useState(false);

  const [learningPath, setLearningPath] = useState(null);
  const [learningPathError, setLearningPathError] = useState("");

  const fileInputRef = useRef(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  // Quiz states
const [quiz, setQuiz] = useState(null);
const [quizTopic, setQuizTopic] = useState("");
const [quizLoading, setQuizLoading] = useState(false);
const [quizError, setQuizError] = useState("");
const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
const [selectedAnswers, setSelectedAnswers] = useState({});
const [quizSubmitted, setQuizSubmitted] = useState(false);
// Study workspace states
const [expandedTopic, setExpandedTopic] = useState(null);
const [studyPrompt, setStudyPrompt] = useState("");
const [chatMessages, setChatMessages] = useState([]);
const [chatLoading, setChatLoading] = useState(false);
const [chatError, setChatError] = useState("");
  const menuItems = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "My Documents", icon: FileText },
    { name: "Quizzes", icon: ClipboardList },
    { name: "Analytics", icon: BarChart3 },
  ];

  // Verify login session
  useEffect(() => {
    const verifyUser = async () => {
      const token = sessionStorage.getItem("token");

      if (!token) {
        setCheckingAuth(false);
        return;
      }

      try {
        const response = await fetch(
          `${API_URL}/api/auth/me`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error("Session expired");
        }

        const data = await response.json();

        setLoggedInUser(data);
        sessionStorage.setItem("user", JSON.stringify(data));
      } catch {
        sessionStorage.removeItem("token");
        sessionStorage.removeItem("user");
        setLoggedInUser(null);
      } finally {
        setCheckingAuth(false);
      }
    };

    verifyUser();
  }, []);

  // Fetch documents
  const loadDocuments = async () => {
    const token = sessionStorage.getItem("token");

    if (!token) return false;

    setDocumentsLoading(true);
    setDocumentsError("");

    try {
      const response = await fetch(
        `${API_URL}/api/documents`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Unable to load documents");
      }

      const data = await response.json();

      setDocuments(data);
      return true;
    } catch (error) {
      setDocumentsError(error.message);
      return false;
    } finally {
      setDocumentsLoading(false);
    }
  };

  // Load documents after login
  useEffect(() => {
    if (loggedInUser) {
      loadDocuments();
    }
  }, [loggedInUser]);

  // Navigation
  const handleNavigation = (page) => {
    setActivePage(page);
    setSidebarOpen(false);
  };

  // Logout
  const handleLogout = () => {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");

    setLoggedInUser(null);
    setDocuments([]);
    setDocumentsError("");
    setExtractedDocument(null);
    setLearningPath(null);
    setLearningPathError("");
    setActivePage("Dashboard");
    setSidebarOpen(false);
  };

  // Upload PDF and extract text
  const handleDashboardUpload = async (event) => {
    const input = event.currentTarget;
    const file = input.files?.[0];

    if (!file) return;

    const isPdf =
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf");

    if (!isPdf) {
      alert("Please select only PDF files.");
      input.value = "";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      alert("File size should be less than 10MB.");
      input.value = "";
      return;
    }

    const token = sessionStorage.getItem("token");

    if (!token) {
      alert("Please login again.");
      input.value = "";
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    setUploading(true);
    setExtractionError("");
    setExtractedDocument(null);
    setLearningPath(null);
    setLearningPathError("");
    setDocumentsError("");

    try {
      // Upload PDF
      const response = await fetch(
        `${API_URL}/api/documents/upload`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      const responseText = await response.text();

      let responseData = {};

      if (responseText) {
        try {
          responseData = JSON.parse(responseText);
        } catch {
          responseData = { message: responseText };
        }
      }

      if (!response.ok) {
        throw new Error(
          responseData.message ||
            responseData.error ||
            responseText ||
            "PDF upload failed"
        );
      }

      await loadDocuments();

      if (!responseData.id) {
        throw new Error(
          "PDF uploaded, but document ID was not received."
        );
      }

      // Extract PDF text
      setUploading(false);
      setExtracting(true);

      const extractResponse = await fetch(
        `${API_URL}/api/documents/${responseData.id}/extract`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const extractText = await extractResponse.text();

      let extractData = {};

      if (extractText) {
        try {
          extractData = JSON.parse(extractText);
        } catch {
          extractData = { message: extractText };
        }
      }

      if (!extractResponse.ok) {
        throw new Error(
          extractData.message ||
            extractData.error ||
            extractText ||
            "PDF text extraction failed"
        );
      }

     setExtractedDocument(extractData);
setExtracting(false);

// Automatically generate AI Learning Path
await handleGenerateLearningPath(responseData.id);
    } catch (error) {
      setExtractionError(error.message);
      alert(error.message || "Something went wrong.");
    } finally {
      setUploading(false);
      setExtracting(false);
      input.value = "";
    }
  };

  // Generate AI Learning Path
  const handleGenerateLearningPath = async (documentIdOverride = null) => {
   const documentId =
  documentIdOverride ||
  extractedDocument?.documentId ||
  documents[0]?.id;

    if (!documentId) {
      setLearningPathError("Please upload a PDF first.");
      return;
    }

    const token = sessionStorage.getItem("token");

    setGeneratingLearningPath(true);
    setLearningPathError("");
    setLearningPath(null);

    try {
      const response = await fetch(
       `${API_URL}/api/learning-paths/generate/${documentId}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const responseText = await response.text();

      let data = {};

      if (responseText) {
        try {
          data = JSON.parse(responseText);
        } catch {
          data = { message: responseText };
        }
      }

      if (!response.ok) {
        throw new Error(
          data.error ||
            data.message ||
            "Learning path generation failed."
        );
      }

      const parsedLearningPath = parseLearningPath(
        data.learningPath
      );

      setLearningPath(parsedLearningPath);
    } catch (error) {
      setLearningPathError(error.message);
    } finally {
      setGeneratingLearningPath(false);
    }
  };
  // Generate AI Learning Path from typed topic
const handleGenerateLearningPathFromText = async () => {
  const topic = studyPrompt.trim();

  if (!topic) return;

  const token = sessionStorage.getItem("token");

  if (!token) {
    setLearningPathError("Please login again.");
    return;
  }

  setGeneratingLearningPath(true);
  setLearningPathError("");
  setLearningPath(null);
  setStudyPrompt("");

  try {
    const response = await fetch(
      `${API_URL}/api/learning-paths/generate-from-text`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ topic }),
      }
    );

    const responseText = await response.text();
    let data = {};

    try {
      data = responseText ? JSON.parse(responseText) : {};
    } catch {
      throw new Error("Invalid server response.");
    }

    if (!response.ok) {
      throw new Error(
        data.error || data.message || "Learning path generation failed."
      );
    }

    const parsedLearningPath = parseLearningPath(data.learningPath);

    setLearningPath(parsedLearningPath);
    setActivePage("Dashboard");

  } catch (error) {
    setLearningPathError(error.message);
  } finally {
    setGeneratingLearningPath(false);
  }
};
// Generate Quiz
const handleStartQuiz = async (topic) => {
  const token = sessionStorage.getItem("token");

  if (!token) {
    setQuizError("Please login again.");
    return;
  }

  setQuizLoading(true);
  setQuizError("");
  setQuiz(null);
  setQuizTopic(topic);
  setCurrentQuestionIndex(0);
  setSelectedAnswers({});
  setQuizSubmitted(false);

  try {
    const response = await fetch(
      `${API_URL}/api/learning-paths/generate-quiz`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ topic }),
      }
    );

    const responseText = await response.text();
    let data = {};

    try {
      data = responseText ? JSON.parse(responseText) : {};
    } catch {
      throw new Error("Invalid server response.");
    }

    if (!response.ok) {
      throw new Error(
        data.error || data.message || "Quiz generation failed."
      );
    }

    let quizData = data.quiz;

    if (typeof quizData === "string") {
      const cleaned = quizData
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/, "")
        .replace(/\s*```$/, "")
        .trim();

      quizData = JSON.parse(cleaned);
    }

    if (
      !quizData ||
      !Array.isArray(quizData.questions) ||
      quizData.questions.length === 0
    ) {
      throw new Error("AI did not generate valid questions.");
    }

    setQuiz(quizData);
    setActivePage("Quizzes");
  } catch (error) {
    setQuizError(error.message);
  } finally {
    setQuizLoading(false);
  }
};

const handleSendMessage = async () => {
  const message = studyPrompt.trim();

  if (!message || chatLoading) return;

  const token = sessionStorage.getItem("token");

  if (!token) {
    setChatError("Please login again.");
    return;
  }

  setChatMessages((prev) => [
    ...prev,
    { role: "user", text: message }
  ]);

  setStudyPrompt("");
  setChatLoading(true);
  setChatError("");

  try {
    const response = await fetch(
     `${API_URL}/api/learning-paths/chat`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ message }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "AI response failed.");
    }

    setChatMessages((prev) => [
      ...prev,
      { role: "assistant", text: data.answer }
    ]);

  } catch (error) {
    setChatError(error.message);
  } finally {
    setChatLoading(false);
  }
};

  // Authentication loading
  if (checkingAuth) {
    return (
      <div className="auth-loading">
        Verifying session...
      </div>
    );
  }

  // Login / Register
  if (!loggedInUser) {
    if (showRegister) {
      return (
        <Register
          onBackToLogin={() => setShowRegister(false)}
        />
      );
    }

    return (
      <Login
        onLogin={(data) => {
          sessionStorage.setItem("token", data.token);
          sessionStorage.setItem("user", JSON.stringify(data));
          setLoggedInUser(data);
        }}
        onShowRegister={() => setShowRegister(true)}
      />
    );
  }

  // Learning path summary
  const totalTopics = learningPath?.length || 0;

  const difficultyCounts = {
    easy: learningPath?.filter((topic) =>
      String(topic.difficulty_level || "")
        .toLowerCase()
        .includes("easy")
    ).length || 0,

    medium: learningPath?.filter((topic) =>
      String(topic.difficulty_level || "")
        .toLowerCase()
        .includes("medium")
    ).length || 0,

    advanced: learningPath?.filter((topic) => {
      const difficulty = String(
        topic.difficulty_level || ""
      ).toLowerCase();

      return (
        difficulty.includes("hard") ||
        difficulty.includes("advanced")
      );
    }).length || 0,
  };

  return (
    <div className="app">

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`sidebar ${
          sidebarOpen ? "sidebar-open" : ""
        }`}
      >
        <div className="brand">
          <div className="brand-icon">
            <BookOpen size={22} />
          </div>

          <span>
            SmartLearn<span className="brand-ai"> AI</span>
          </span>

          <button
            className="sidebar-close"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        <p className="menu-label">WORKSPACE</p>

        <nav>
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`nav-item ${
                  activePage === item.name ? "active" : ""
                }`}
                onClick={() => handleNavigation(item.name)}
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <button className="nav-item">
            <Settings size={19} />
            <span>Settings</span>
          </button>

          <div className="upgrade-card">
            <div className="upgrade-icon">
              <Sparkles size={20} />
            </div>

            <h4>Study smarter with AI</h4>

            <p>
              Make your learning more productive with SmartLearn AI.
            </p>
          </div>

          <div className="sidebar-footer">
            <span className="online-dot" />
            Your learning space
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main">

        {/* Topbar */}
        <header className="topbar">
          <button
            className="mobile-menu"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu size={22} />
          </button>

          <div className="search-box">
            <Search size={18} />
            <input placeholder="Search documents, quizzes..." />
            <span className="search-shortcut">⌘ K</span>
          </div>

          <div className="topbar-right">
            <button
              className="icon-button"
              aria-label="Notifications"
            >
              <Bell size={19} />
              <span className="notification-dot" />
            </button>

            <div className="topbar-divider" />

            <button
              type="button"
              className="profile"
              onClick={() => handleNavigation("Profile")}
              style={{
                border: "none",
                background: "transparent",
                cursor: "pointer",
                textAlign: "left",
              }}
            >
              <div className="avatar">
                {loggedInUser.name?.charAt(0).toUpperCase()}
              </div>

              <div className="profile-info">
                <strong>{loggedInUser.name}</strong>
                <small>{loggedInUser.role}</small>
              </div>
            </button>

            <button
              className="logout-button"
              onClick={handleLogout}
            >
              Logout
            </button>
          </div>
        </header>

        {/* My Documents */}
        {activePage === "My Documents" ? (
          <>
            {documentsError && (
              <div className="empty-state error-state">
                {documentsError}
              </div>
            )}

            <Documents
              documents={documents}
              loading={documentsLoading}
            />
          </>
        ) : activePage === "Profile" ? (
          <Profile
            user={loggedInUser}
            documents={documents}
          />
        
) : activePage === "Dashboard" ? (
  <section className="content study-home">

    {/* Main Study Workspace */}
    <div className="study-welcome">
      <span className="section-kicker">SMARTLEARN AI WORKSPACE</span>
      <h1>What would you like to learn today?</h1>
      <p>
        Upload your study material and let AI organize your learning journey.
      </p>
    </div>

    {/* ChatGPT Style Prompt Box */}
    <div className="study-prompt-box">
      <textarea
        value={studyPrompt}
        onChange={(e) => setStudyPrompt(e.target.value)}
        placeholder="Ask anything about your studies..."
        rows={3}
      />

      <div className="study-prompt-actions">
        <button
          type="button"
          className="study-attach-button"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading || extracting}
        >
          <Upload size={18} />
          {uploading ? "Uploading..." : "Attach PDF"}
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,application/pdf"
          hidden
          disabled={uploading || extracting}
          onChange={handleDashboardUpload}
        />

       <button
  type="button"
  className="study-send-button"
onClick={handleGenerateLearningPathFromText}
  disabled={!studyPrompt.trim() || chatLoading}
>
  {chatLoading ? "Thinking..." : "Ask AI"}
  <ArrowUpRight size={17} />
</button>
      </div>
    </div>

    <p className="study-prompt-note">
      Upload a PDF to generate your personalized learning roadmap.
      Text-based AI chat will be connected in the next backend step.
    </p>
{chatError && (
  <div className="empty-state error-state">
    {chatError}
  </div>
)}

{chatMessages.length > 0 && (
  <div className="study-chat-messages">
    {chatMessages.map((item, index) => (
      <div
        key={index}
        className={`study-chat-message ${
          item.role === "user" ? "user-message" : "ai-message"
        }`}
      >
        <strong>
          {item.role === "user" ? "You" : "SmartLearn AI"}
        </strong>

        <div className="chat-markdown">
  <ReactMarkdown remarkPlugins={[remarkGfm]}>
    {item.text}
  </ReactMarkdown>
</div>
      </div>
    ))}
  </div>
)}

{chatLoading && (
  <div className="study-chat-loading">
    SmartLearn AI is thinking...
  </div>
)}
    {/* Processing Status */}
    {uploading && (
      <div className="empty-state">
        Uploading your PDF...
      </div>
    )}

    {extracting && (
      <div className="empty-state">
        Extracting text from your PDF...
      </div>
    )}

    {extractionError && (
      <div className="empty-state error-state">
        {extractionError}
      </div>
    )}

    {generatingLearningPath && (
      <div className="empty-state">
        AI is analyzing your PDF and creating your learning roadmap...
      </div>
    )}

    {learningPathError && (
      <div className="empty-state error-state">
        <p>Learning path generation failed: {learningPathError}</p>

        <button
          type="button"
          className="generate-learning-path-button"
          onClick={() =>
            handleGenerateLearningPath(
              extractedDocument?.documentId || documents[0]?.id
            )
          }
          disabled={generatingLearningPath}
        >
          Retry AI Generation
        </button>
      </div>
    )}

    {/* AI Generated Topics */}
    {learningPath && (
      <section className="study-topics-section">

        <div className="study-topics-heading">
          <div>
            <span className="section-kicker">YOUR AI STUDY PLAN</span>
            <h2>Learning Roadmap</h2>
            <p>
              Select a topic to explore its learning content.
            </p>
          </div>

          <span className="roadmap-count">
            {totalTopics} Topics
          </span>
        </div>

        <div className="study-topic-list">
          {learningPath.map((topic, index) => {
            const title = getTopicTitle(topic);

            const subtopics = Array.isArray(topic.subtopics)
              ? topic.subtopics
              : [];

            const difficulty =
              topic.difficulty_level ||
              topic.difficulty ||
              "Not specified";

            const isExpanded = expandedTopic === index;

            return (
              <article
                className="study-topic-card"
                key={`${title}-${index}`}
              >
                <button
                  type="button"
                  className="study-topic-toggle"
                  onClick={() =>
                    setExpandedTopic(isExpanded ? null : index)
                  }
                >
                  <span className="study-topic-number">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <span className="study-topic-title">
                    <strong>{title}</strong>

                    <small>
                      {subtopics.length} Subtopics
                    </small>
                  </span>

                  <span
                    className={`difficulty-badge ${getDifficultyClass(
                      difficulty
                    )}`}
                  >
                    {difficulty}
                  </span>

                  <ChevronDown
                    size={19}
                    className={isExpanded ? "topic-chevron-open" : ""}
                  />
                </button>

                {isExpanded && (
                  <div className="study-topic-content">

                    {topic.simple_explanation && (
                      <div className="topic-detail-block">
                        <h4>Overview</h4>
                        <p>{topic.simple_explanation}</p>
                      </div>
                    )}

                    {subtopics.length > 0 && (
                      <div className="topic-detail-block">
                        <h4>Topics covered</h4>

                        <div className="subtopic-list">
                          {subtopics.map((subtopic, subIndex) => (
                            <div
                              className="subtopic-item"
                              key={subIndex}
                            >
                              <span className="subtopic-dot" />
                              <span>
                                {getSubtopicTitle(subtopic)}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {Array.isArray(topic.prerequisites) &&
                      topic.prerequisites.length > 0 && (
                        <div className="topic-detail-block">
                          <h4>Prerequisites</h4>

                          <div className="prerequisite-list">
                            {topic.prerequisites.map((item, itemIndex) => (
                              <span key={itemIndex}>
                                {typeof item === "string"
                                  ? item
                                  : getSubtopicTitle(item)}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                    {topic.practical_example && (
                      <div className="topic-detail-block">
                        <h4>Practical example</h4>
                        <div className="practical-example">
                          {topic.practical_example}
                        </div>
                      </div>
                    )}

                    {!topic.simple_explanation &&
                      subtopics.length === 0 &&
                      !topic.practical_example && (
                        <p className="topic-no-details">
                          No additional study content is available for this topic.
                        </p>
                      )}

                    <div className="study-topic-quiz">
                      <button
                        type="button"
                        className="generate-learning-path-button"
                        onClick={() => handleStartQuiz(title)}
                        disabled={quizLoading}
                      >
                        <ClipboardList size={17} />
                        {quizLoading && quizTopic === title
                          ? "Generating Quiz..."
                          : "Generate Quiz"}
                      </button>
                    </div>

                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>
    )}

    {/* Recent Documents */}
    {documents.length > 0 && (
      <div className="study-recent-documents">
        <div className="study-topics-heading">
          <div>
            <span className="section-kicker">YOUR LIBRARY</span>
            <h2>Recent Documents</h2>
          </div>

          <button
            className="view-all"
            onClick={() => handleNavigation("My Documents")}
          >
            View all
            <ArrowUpRight size={16} />
          </button>
        </div>

        {documents.slice(0, 3).map((document) => (
          <div className="document-row" key={document.id}>
            <div className="pdf-icon">
              <FileText size={20} />
            </div>

            <div className="document-info">
              <strong>{document.originalFileName}</strong>
              <small>
                PDF Document · {formatFileSize(document.fileSize)}
                {" · "}
                {formatDate(document.uploadedAt)}
              </small>
            </div>

            <span className="doc-status">Uploaded</span>
          </div>
        ))}
      </div>
    )}

  </section>
        ) : activePage === "Quizzes" ? (
          <section className="content">
            <div className="section-heading">
              <div>
                <span className="section-kicker">TEST YOUR KNOWLEDGE</span>
                <h2>Learning Quiz</h2>
                <p>Practice what you have learned from your study material.</p>
              </div>
            </div>

            {quizError && (
              <div className="empty-state error-state">
                {quizError}
              </div>
            )}

            {!quiz ? (
              <div className="empty-state">
                <div className="empty-icon">
                  <ClipboardList size={25} />
                </div>
                <h3>No quiz generated yet</h3>
                <p>
                  Go to your Learning Roadmap and select Start Quiz
                  under any topic.
                </p>
                <button
                  type="button"
                  className="empty-upload-button"
                  onClick={() => handleNavigation("Dashboard")}
                >
                  Go to Dashboard
                </button>
              </div>
            ) : !quizSubmitted ? (
              <div className="extraction-panel">
                <div className="extraction-header">
                  <div className="extraction-heading-icon">
                    <ClipboardList size={21} />
                  </div>
                  <div>
                    <span className="section-kicker">TOPIC QUIZ</span>
                    <h2>{quizTopic}</h2>
                    <p>
                      Question {currentQuestionIndex + 1} of{" "}
                      {quiz.questions.length}
                    </p>
                  </div>
                </div>

                <div className="quiz-progress">
                  <div
                    className="quiz-progress-fill"
                    style={{
                      width: `${
                        ((currentQuestionIndex + 1) /
                          quiz.questions.length) * 100
                      }%`
                    }}
                  />
                </div>

                <div className="quiz-question">
                  <h3>
                    {quiz.questions[currentQuestionIndex].question}
                  </h3>

                  <div className="quiz-options">
                    {quiz.questions[currentQuestionIndex].options.map(
                      (option, index) => (
                        <button
                          type="button"
                          key={index}
                          className={`quiz-option ${
                            selectedAnswers[currentQuestionIndex] === option
                              ? "selected"
                              : ""
                          }`}
                          onClick={() =>
                            setSelectedAnswers((prev) => ({
                              ...prev,
                              [currentQuestionIndex]: option
                            }))
                          }
                        >
                          <span>
                            {String.fromCharCode(65 + index)}
                          </span>
                          {option}
                        </button>
                      )
                    )}
                  </div>
                </div>

                <div className="generate-path-row">
                  <button
                    type="button"
                    className="text-button"
                    disabled={currentQuestionIndex === 0}
                    onClick={() =>
                      setCurrentQuestionIndex((prev) => prev - 1)
                    }
                  >
                    Previous
                  </button>

                  {currentQuestionIndex <
                  quiz.questions.length - 1 ? (
                    <button
                      type="button"
                      className="generate-learning-path-button"
                      disabled={
                        selectedAnswers[currentQuestionIndex] === undefined
                      }
                      onClick={() =>
                        setCurrentQuestionIndex((prev) => prev + 1)
                      }
                    >
                      Next Question
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="generate-learning-path-button"
                      disabled={
                        Object.keys(selectedAnswers).length !==
                        quiz.questions.length
                      }
                      onClick={() => setQuizSubmitted(true)}
                    >
                      Submit Quiz
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="extraction-panel">
                <div className="extraction-header">
                  <div className="extraction-heading-icon">
                    <CheckCircle2 size={21} />
                  </div>
                  <div>
                    <span className="section-kicker">QUIZ COMPLETED</span>
                    <h2>Your Result</h2>
                    <p>{quizTopic}</p>
                  </div>
                </div>

                <div className="quiz-result">
                  <h2>
                    {quiz.questions.filter(
                      (question, index) =>
                        selectedAnswers[index] === question.correctAnswer
                    ).length}
                    {" / "}
                    {quiz.questions.length}
                  </h2>
                  <p>Your correct answers</p>
                </div>

                {quiz.questions.map((question, index) => {
                  const isCorrect =
                    selectedAnswers[index] === question.correctAnswer;

                  return (
                    <div className="topic-detail-block" key={index}>
                      <h4>
                        {index + 1}. {question.question}
                      </h4>

                      <p>
                        Your answer:{" "}
                        {selectedAnswers[index] || "Not answered"}
                      </p>

                      <p>
                        Correct answer: {question.correctAnswer}
                      </p>

                      <p>
                        {isCorrect ? "Correct" : "Incorrect"} —{" "}
                        {question.explanation}
                      </p>
                    </div>
                  );
                })}

                <button
                  type="button"
                  className="generate-learning-path-button"
                  onClick={() => {
                    setQuiz(null);
                    setQuizSubmitted(false);
                    setSelectedAnswers({});
                    setCurrentQuestionIndex(0);
                    handleNavigation("Dashboard");
                  }}
                >
                  Back to Dashboard
                </button>
              </div>
            )}
          </section>
        ) : (
          /* Other pages - temporary placeholder */
          <section className="content">
            <div className="section-heading">
              <div>
                <span className="section-kicker">WORKSPACE</span>
                <h2>{activePage}</h2>
                <p>This section is under development.</p>
              </div>
            </div>
          </section>
        )}

      </main>
    </div>
  );
}

export default App;