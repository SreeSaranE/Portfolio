"use client";

import { useState } from "react";

import { motion } from "framer-motion";

import {
  FaGithub,
  FaLinkedin,
  FaArrowDown,
  FaMoon,
  FaSun,
  FaArrowRight,
} from "react-icons/fa";

const projects = [
  {
    title: "YOLO DEFECT DETECTION",
    description:
      "AI-powered industrial defect detection system for areca plates using YOLO and computer vision.",
    stack: "YOLO • Python • OpenCV",
  },
  {
    title: "OLLAMA AI LAB",
    description:
      "Running multiple local AI models with Ollama and WebUI for private offline AI workflows.",
    stack: "Ollama • LLMs • Linux",
  },
  {
    title: "YOUTUBE AUTOMATION",
    description:
      "yt-dlp automation pipeline that monitors channels and downloads latest uploads automatically.",
    stack: "Python • Automation • Linux",
  },
  {
    title: "SELF HOSTED JELLYFIN",
    description:
      "Self-hosted streaming server replacing commercial streaming platforms.",
    stack: "Jellyfin • Docker • Linux",
  },
  {
    title: "AI DRONE SYSTEM",
    description:
      "Real-time AI drone system with image classification and NLP-based intelligence.",
    stack: "TensorFlow • NLP • AI",
  },
  {
    title: "ARTICALIZE",
    description:
      "Open-source NLP article summarization platform built with Python.",
    stack: "Python • NLP • ML",
  },
];

export default function Home() {
  const [darkMode, setDarkMode] = useState(true);

  return (
    <main
      className={`${
        darkMode ? "bg-black text-white" : "bg-white text-black"
      } overflow-x-hidden transition-all duration-500`}
    >
      {/* THEME TOGGLE */}
      <button
        onClick={() => setDarkMode(!darkMode)}
        className={`fixed top-6 right-6 z-50 border backdrop-blur-xl p-4 rounded-full transition-all duration-300 hover:scale-110 ${
          darkMode
            ? "border-white/20 bg-black/40 text-white"
            : "border-black/20 bg-white/40 text-black"
        }`}
      >
        {darkMode ? <FaSun size={18} /> : <FaMoon size={18} />}
      </button>

      {/* HERO */}
      <section
        className={`min-h-screen flex items-center px-8 md:px-20 relative border-b ${
          darkMode ? "border-white/10" : "border-black/10"
        }`}
      >
        <div className="grid md:grid-cols-2 gap-20 items-center w-full">
          
          {/* LEFT CONTENT */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1 }}
          >
            <p
              className={`uppercase tracking-[0.4em] text-sm mb-6 ${
                darkMode ? "text-gray-500" : "text-gray-600"
              }`}
            >
              AI SYSTEMS • AUTOMATION • LINUX
            </p>

            <h1 className="text-6xl md:text-9xl font-black leading-none tracking-tight">
              SREESARAN
            </h1>

            <p
              className={`max-w-2xl text-lg md:text-2xl mt-10 leading-relaxed ${
                darkMode ? "text-gray-400" : "text-gray-700"
              }`}
            >
              Building intelligent systems, local AI infrastructure,
              automation tools, and scalable ML applications.
            </p>

            {/* BUTTONS */}
            <div className="flex flex-wrap items-center gap-6 mt-14">
              <a
                href="#projects"
                className={`min-w-[220px] text-center border px-8 py-4 uppercase tracking-widest text-sm transition-all duration-300 ${
                  darkMode
                    ? "border-white text-white hover:bg-white hover:text-black"
                    : "border-black text-black hover:bg-black hover:text-white"
                }`}
              >
                Explore Projects
              </a>

              <a
                href="/resume.pdf"
                className={`min-w-[220px] text-center border px-8 py-4 uppercase tracking-widest text-sm transition-all duration-300 ${
                  darkMode
                    ? "border-white/20 text-white hover:border-white"
                    : "border-black/20 text-black hover:border-black"
                }`}
              >
                Resume
              </a>
            </div>
          </motion.div>

          {/* RIGHT IMAGE */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1 }}
            className="flex justify-center md:justify-end"
          >
            <div
              className={`relative overflow-hidden rounded-[40px] border ${
                darkMode
                  ? "border-white/10 bg-white/[0.02]"
                  : "border-black/10 bg-black/[0.02]"
              } backdrop-blur-xl p-3`}
            >
              <img
                src="/profile.png"
                alt="Sreesaran"
                className="w-[30px] md:w-[440px] h-[440px] md:h-[520px] object-cover rounded-[30px]"
              />

              {/* OVERLAY */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent rounded-[30px]" />
            </div>
          </motion.div>
        </div>

        {/* SCROLL ICON */}
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className={`absolute bottom-10 left-8 md:left-20 ${
            darkMode ? "text-gray-500" : "text-gray-700"
          }`}
        >
          <FaArrowDown size={20} />
        </motion.div>
      </section>

      {/* PHILOSOPHY */}
      <section
        className={`py-40 px-8 md:px-20 border-b ${
          darkMode ? "border-white/10" : "border-black/10"
        }`}
      >
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 1 }}
          className="max-w-5xl"
        >
          <p
            className={`text-sm uppercase tracking-[0.3em] mb-8 ${
              darkMode ? "text-gray-500" : "text-gray-600"
            }`}
          >
            Philosophy
          </p>

          <h2
            className={`text-4xl md:text-7xl font-bold leading-tight ${
              darkMode ? "text-gray-100" : "text-gray-900"
            }`}
          >
            I believe software should be fast, private, efficient,
            and self-hosted.
          </h2>
        </motion.div>
      </section>

      {/* PROJECTS */}
      <section
        id="projects"
        className={`py-40 px-8 md:px-20 border-b ${
          darkMode ? "border-white/10" : "border-black/10"
        }`}
      >
        <div className="mb-24">
          <p
            className={`text-sm uppercase tracking-[0.3em] mb-8 ${
              darkMode ? "text-gray-500" : "text-gray-600"
            }`}
          >
            Selected Work
          </p>

          <h2 className="text-5xl md:text-8xl font-bold">
            PROJECTS
          </h2>
        </div>

        <div className="space-y-16">
          {projects.map((project, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 60 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
              whileHover={{ scale: 1.01 }}
              className={`border p-10 md:p-16 transition-all duration-500 backdrop-blur-xl
              ${
                darkMode
                  ? "border-white/10 hover:border-white/40 bg-white/[0.02]"
                  : "border-black/10 hover:border-black/40 bg-black/[0.02]"
              }`}
            >
              <div className="grid md:grid-cols-2 gap-10 items-center">
                <div>
                  <h3 className="text-3xl md:text-5xl font-bold leading-tight mb-6">
                    {project.title}
                  </h3>
                </div>

                <div>
                  <p
                    className={`text-lg leading-relaxed mb-6 ${
                      darkMode ? "text-gray-400" : "text-gray-700"
                    }`}
                  >
                    {project.description}
                  </p>

                  <div className="flex items-center justify-between flex-wrap gap-6 mt-6">
                    <p
                      className={`uppercase tracking-[0.2em] text-sm ${
                        darkMode ? "text-gray-500" : "text-gray-600"
                      }`}
                    >
                      {project.stack}
                    </p>

                    <button
                      className={`group flex items-center gap-3 border px-6 py-3 uppercase tracking-widest text-xs transition-all duration-300 ${
                        darkMode
                          ? "border-white/20 hover:border-white"
                          : "border-black/20 hover:border-black"
                      }`}
                    >
                      View Project

                      <FaArrowRight className="group-hover:translate-x-1 transition-all duration-300" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CONTACT */}
      <section className="py-40 px-8 md:px-20">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 1 }}
          className="max-w-4xl"
        >
          <p
            className={`text-sm uppercase tracking-[0.3em] mb-8 ${
              darkMode ? "text-gray-500" : "text-gray-600"
            }`}
          >
            Contact
          </p>

          <h2 className="text-5xl md:text-8xl font-bold leading-tight mb-16">
            LET'S BUILD
            <br />
            SOMETHING
            <br />
            GREAT.
          </h2>

          <div
            className={`space-y-4 text-lg mb-12 ${
              darkMode ? "text-gray-400" : "text-gray-700"
            }`}
          >
            <p>sreesaran1007@gmail.com</p>
            <p>+91 76677 43577</p>
          </div>

          <div className="flex gap-8 text-3xl">
            <a
              href="https://github.com/SreeSaranE"
              target="_blank"
              className={`transition-all duration-300 ${
                darkMode
                  ? "hover:text-gray-400"
                  : "hover:text-gray-700"
              }`}
            >
              <FaGithub />
            </a>

            <a
              href="https://linkedin.com/in/sreesaran"
              target="_blank"
              className={`transition-all duration-300 ${
                darkMode
                  ? "hover:text-gray-400"
                  : "hover:text-gray-700"
              }`}
            >
              <FaLinkedin />
            </a>
          </div>
        </motion.div>
      </section>
    </main>
  );
}