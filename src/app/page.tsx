"use client";

import { motion } from "framer-motion";
import {
  FaGithub,
  FaLinkedin,
  FaArrowDown,
} from "react-icons/fa";

const projects = [
  {
    title: "ARTICALIZE",
    description:
      "Open-source NLP article summarization platform built with Python.",
    stack: "Python • NLP • ML",
  },
  {
    title: "YOLO DEFECT DETECTION",
    description:
      "AI-powered industrial defect detection system for areca plates using YOLO and computer vision.",
    stack: "YOLO • Python • OpenCV",
  },
  {
    title: "AI DRONE SYSTEM",
    description:
      "Real-time AI drone system with image classification and NLP-based intelligence.",
    stack: "TensorFlow • NLP • AI",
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
      "Self-hosted streaming server replacing commercial streaming platforms using Jellyfin.",
    stack: "Jellyfin • Docker • Linux",
  },

];

export default function Home() {
  return (
    <main className="bg-black text-white overflow-x-hidden">
      {/* HERO */}
      <section className="min-h-screen flex flex-col justify-center px-8 md:px-20 relative border-b border-white/10">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
        >
          <p className="uppercase tracking-[0.4em] text-sm text-gray-500 mb-6">
            AI SYSTEMS • AUTOMATION • LINUX
          </p>

          <h1 className="text-6xl md:text-9xl font-black leading-none tracking-tight">
            SREESARAN
          </h1>

          <p className="max-w-2xl text-gray-400 text-lg md:text-2xl mt-10 leading-relaxed">
            Building intelligent systems, local AI infrastructure,
            automation tools, and scalable ML applications.
          </p>

          <div className="flex gap-6 mt-12 flex-wrap">
            <a
              href="#projects"
              className="border border-white px-8 py-4 uppercase tracking-widest text-sm hover:bg-white hover:text-black transition-all duration-300"
            >
              Explore Projects
            </a>

            <a
              href="/resume.pdf"
              className="border border-white/20 px-8 py-4 uppercase tracking-widest text-sm hover:border-white transition-all duration-300"
            >
              Resume
            </a>
          </div>
        </motion.div>

        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="absolute bottom-10 left-8 md:left-20 text-gray-500"
        >
          <FaArrowDown size={20} />
        </motion.div>
      </section>

      {/* PHILOSOPHY */}
      <section className="py-40 px-8 md:px-20 border-b border-white/10">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 1 }}
          className="max-w-5xl"
        >
          <p className="text-sm uppercase tracking-[0.3em] text-gray-500 mb-8">
            Philosophy
          </p>

          <h2 className="text-4xl md:text-7xl font-bold leading-tight text-gray-100">
            I believe software should be
            fast, private, efficient,
            and self-hosted.
          </h2>
        </motion.div>
      </section>

      {/* INFRASTRUCTURE */}
      <section className="py-40 px-8 md:px-20 border-b border-white/10">
        <div className="grid md:grid-cols-2 gap-20">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-gray-500 mb-8">
              Infrastructure
            </p>

            <h2 className="text-5xl md:text-7xl font-bold leading-tight">
              LOCAL AI
              <br />
              SELF HOSTED
              <br />
              AUTOMATION
            </h2>
          </div>

          <div className="space-y-8 text-gray-400 text-lg leading-relaxed">
            <p>
              Experienced Arch Linux user with advanced Linux workflows,
              terminal customization, and open-source tooling.
            </p>

            <p>
              Running multiple local AI models using Ollama integrated with
              WebUI for offline AI experimentation and inference.
            </p>

            <p>
              Built automation pipelines using Python and yt-dlp to monitor
              YouTube channels and automatically download new uploads.
            </p>

            <p>
              Self-hosting Jellyfin media infrastructure to maintain complete
              ownership over streaming and media workflows.
            </p>
          </div>
        </div>
      </section>

      {/* PROJECTS */}
      <section
        id="projects"
        className="py-40 px-8 md:px-20 border-b border-white/10"
      >
        <div className="mb-24">
          <p className="text-sm uppercase tracking-[0.3em] text-gray-500 mb-8">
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
              className="border border-white/10 p-10 md:p-16 hover:border-white/40 transition-all duration-500 bg-white/[0.02] backdrop-blur-xl"
            >
              <div className="grid md:grid-cols-2 gap-10 items-center">
                <div>
                  <h3 className="text-3xl md:text-5xl font-bold leading-tight mb-6">
                    {project.title}
                  </h3>
                </div>

                <div>
                  <p className="text-gray-400 text-lg leading-relaxed mb-6">
                    {project.description}
                  </p>

                  <p className="uppercase tracking-[0.2em] text-sm text-gray-500">
                    {project.stack}
                  </p>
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
          <p className="text-sm uppercase tracking-[0.3em] text-gray-500 mb-8">
            Contact
          </p>

          <h2 className="text-5xl md:text-8xl font-bold leading-tight mb-16">
            LET'S BUILD
            <br />
            SOMETHING
            <br />
            GREAT.
          </h2>

          <div className="space-y-4 text-gray-400 text-lg mb-12">
            <p>sreesaran1007@gmail.com</p>
            <p>+91 76677 43577</p>
          </div>

          <div className="flex gap-8 text-3xl">
            <a
              href="https://github.com/SreeSaranE"
              target="_blank"
              className="hover:text-gray-400 transition-all duration-300"
            >
              <FaGithub />
            </a>

            <a
              href="https://linkedin.com/in/sreesaran"
              target="_blank"
              className="hover:text-gray-400 transition-all duration-300"
            >
              <FaLinkedin />
            </a>
          </div>
        </motion.div>
      </section>
    </main>
  );
}