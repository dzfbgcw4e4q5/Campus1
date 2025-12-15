import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./MIT.module.css"; 
import Footer from "../components/Footer";
import { BASE_URL } from '../config';

const API_BASE = process.env.REACT_APP_API_BASE || `${BASE_URL}/api`;
const API_ORIGIN = process.env.REACT_APP_API_ORIGIN || `${BASE_URL}`;

const MIT = () => {
  const [items, setItems] = useState([]);
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [visiblePrograms, setVisiblePrograms] = useState(8);
  const navigate = useNavigate();

  const mit = items?.find(
    (i) => i.title && i.title.toLowerCase().includes("mit")
  );

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setError("");

      try {
        const institutesRes = await fetch(`${API_BASE}/institutes`);
        if (!institutesRes.ok) throw new Error("Failed to load institutes");

        const institutesData = await institutesRes.json();
        setItems(institutesData);

        const programsRes = await fetch(
          `${API_BASE}/programs?university_name=MIT World Peace University`
        );
        if (!programsRes.ok) throw new Error("Failed to load programs");

        const programsData = await programsRes.json();
        setPrograms(programsData);
      } catch (e) {
        setError(e.message || "Failed to load data");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const formatPrice = (amount, currency, period) => {
    if (!amount) return "Price on request";

    const formatted = Number(amount).toLocaleString();
    const currencySymbol = currency === "INR" ? "₹" : currency || "₹";
    const periodText = period ? `/${period.replace("per_", "").replace("_", " ")}` : "";

    return `${currencySymbol} ${formatted}${periodText}`;
  };

  const handleProgramClick = (program) => {
    const isLoggedIn = !!localStorage.getItem("token");
    if (isLoggedIn) {
      navigate("/programs?university_name=MIT World Peace University");
    } else {
      navigate("/student-login");
    }
  };

  const handleApplyClick = (program, e) => {
    e.stopPropagation();
    const isLoggedIn = !!localStorage.getItem("token");

    if (isLoggedIn) {
      navigate("/programs?university_name=MIT World Peace University");
    } else {
      navigate("/student-login");
    }
  };

  const handleViewMore = () => setVisiblePrograms((prev) => prev + 8);
  const handleShowLess = () => setVisiblePrograms(8);

  return (
    <div className={styles.mitContainer}>
      {/* HERO SECTION */}
      <div className={styles.mitHero}>
        <div className={styles.heroImage}>
          <img
            src="/cover-image-mit.webp"
            alt="MIT World Peace University"
          />
        </div>

        <div className={styles.heroContent}>
          <h1>MIT World Peace University</h1>
          <p className={styles.heroSubtitle}>
            Innovation, Excellence & Holistic Development
          </p>

          <div className={styles.heroBadges}>
            <span className={styles.badge}>NAAC A Grade</span>
            <span className={styles.badge}>UGC Approved</span>
            <span className={styles.badge}>AICTE Recognized</span>
          </div>
        </div>
      </div>

      {loading ? (
        <div className={styles.loadingContainer}>
          <div className={styles.loadingSpinner}></div>
          <p>Loading your future...</p>
        </div>
      ) : error ? (
        <div className={styles.errorContainer}>{error}</div>
      ) : (
        <>
          {/* ABOUT SECTION */}
          <section className={styles.aboutSection}>
            <div className={styles.sectionContent}>
              <div className={styles.sectionHeader}>
                <h2>About MIT World Peace University</h2>
                <div className={styles.sectionUnderline}></div>
              </div>

              <div className={styles.aboutCards}>
                <div className={styles.aboutCard}>
                  <div className={styles.aboutIcon}>🎓</div>
                  <h3>Legacy of Excellence</h3>
                  <p>
                    Established in 1983, MIT-WPU has over four decades of
                    educational excellence.
                  </p>
                </div>

                <div className={styles.aboutCard}>
                  <div className={styles.aboutIcon}>🌍</div>
                  <h3>Global Recognition</h3>
                  <p>
                    Known worldwide for research, innovation, and advanced
                    academic programs.
                  </p>
                </div>

                <div className={styles.aboutCard}>
                  <div className={styles.aboutIcon}>🏛️</div>
                  <h3>Modern Infrastructure</h3>
                  <p>
                    A futuristic campus with state-of-the-art educational
                    facilities.
                  </p>
                </div>

                <div className={styles.aboutCard}>
                  <div className={styles.aboutIcon}>🤝</div>
                  <h3>Industry Collaboration</h3>
                  <p>
                    Strong partnerships with global industries for career growth.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* FEATURES SECTION */}
          <section className={styles.featuresSection}>
            <div className={styles.sectionContent}>
              <div className={styles.sectionHeader}>
                <h2>Why Choose MIT-WPU?</h2>
                <div className={styles.sectionUnderline}></div>
              </div>

              <div className={styles.featuresGrid}>
                {[
                  ["🎯", "Industry-Aligned Curriculum"],
                  ["👨‍🏫", "Expert Faculty"],
                  ["🚀", "Innovation Labs"],
                  ["🌍", "Global Exposure"],
                  ["🏆", "Excellent Placements"],
                  ["🏢", "Advanced Infrastructure"],
                ].map(([icon, title], i) => (
                  <div key={i} className={styles.featureCard}>
                    <div className={styles.featureIcon}>{icon}</div>
                    <h3>{title}</h3>
                    <p>
                      MIT-WPU offers modern programs that prepare students for
                      global opportunities.
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* PROGRAMS SECTION */}
          <section className={styles.programsSection}>
            <div className={styles.sectionContent}>
              <div className={styles.sectionHeader}>
                <h2>Academic Programs</h2>
                <div className={styles.sectionUnderline}></div>
              </div>

              {programs.length > 0 ? (
                <>
                  <div className={styles.programsGrid}>
                    {programs.slice(0, visiblePrograms).map((program, index) => (
                      <div
                        key={program.id || index}
                        className={styles.programCard}
                        onClick={() => handleProgramClick(program)}
                      >
                        <div className={styles.programImage}>
                          {/* Course Image as Background */}
                          <div 
                            className={styles.courseImageBg}
                            style={{
                              backgroundImage: `url(${
                                program.image ||
                                "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=600&q=80"
                              })`,
                              backgroundSize: "cover",
                              backgroundPosition: "center",
                            }}
                          ></div>
                          
                          {/* University Logo Display - Same position as before */}
                          <div className={styles.programLogoContainer}>
                            {program.university_logo ? (
                              <img
                                className={styles.programLogoImage}
                                src={
                                  program.university_logo.startsWith("data:image")
                                    ? program.university_logo
                                    : `${API_ORIGIN}${program.university_logo}`
                                }
                                alt="University Logo"
                              />
                            ) : (
                              <div className={styles.programLogo}>MWPU</div>
                            )}
                          </div>
                        </div>

                        <div className={styles.programInfo}>
                          <h3>{program.course_name}</h3>
                          <p>{program.course}</p>

                          <div className={styles.programMeta}>
                            <div className={styles.metaItem}>
                              ⏱️ {program.duration_value}{" "}
                              {program.duration_unit}
                            </div>
                            <div className={styles.metaItem}>
                              📅 {program.schedule_type}
                            </div>
                            <div className={styles.metaItem}>
                              💻 {program.mode_of_program}
                            </div>
                          </div>

                          <div className={styles.programPrice}>
                            {formatPrice(
                              program.price_amount,
                              program.currency,
                              program.price_period
                            )}
                          </div>
                        </div>

                        <div className={styles.programActions}>
                          <button
                            className={styles.btnApply}
                            onClick={(e) => handleApplyClick(program, e)}
                          >
                            Apply Now
                          </button>

                          <button
                            className={styles.btnDetails}
                            onClick={() => handleProgramClick(program)}
                          >
                            View Details
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className={styles.viewMoreContainer}>
                    {visiblePrograms < programs.length ? (
                      <button
                        className={styles.viewMoreBtn}
                        onClick={handleViewMore}
                      >
                        View More Programs
                      </button>
                    ) : (
                      <button
                        className={styles.viewMoreBtn}
                        onClick={handleShowLess}
                      >
                        Show Less
                      </button>
                    )}
                  </div>
                </>
              ) : (
                <div className={styles.noPrograms}>
                  <p>No programs available at the moment.</p>
                </div>
              )}
            </div>
          </section>
        </>
      )}

      <Footer />
    </div>
  );
};

export default MIT;