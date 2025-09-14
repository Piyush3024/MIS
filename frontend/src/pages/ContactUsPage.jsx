// Filepath: C:\Career Development\ecommerce\frontend\src\pages\ContactUsPage.jsx

import React, { useState } from "react";
import { motion } from "framer-motion";
import Confetti from "react-confetti";
import axios from "../lib/axios";

const ContactUsPage = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    number: "",
    message: "",
  });
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post("/contact", formData);
      setIsSubmitted(true);
      setFormData({ name: "", email: "", number: "", message: "" });
    } catch (error) {
      console.error("Error submitting contact form:", error);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      {isSubmitted && (
        <Confetti width={window.innerWidth} height={window.innerHeight} />
      )}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-md w-full bg-white rounded-lg shadow-xl overflow-hidden relative z-10"
      >
        <div className="p-6 sm:p-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-center text-emerald-400 mb-2">
            Contact Us
          </h1>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="name"
                className="block text-sm font-medium text-gray-700"
              >
                Name
              </label>
              <input
                type="text"
                id="name"
                name="name"
                required
                value={formData.name}
                onChange={handleChange}
                className="block w-full px-3 py-2 bg-gray-700 border border-gray-300 rounded-md shadow-sm placeholder-gray-500 focus:outline-none focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm"
              />
            </div>
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-gray-700"
              >
                Email
              </label>
              <input
                type="email"
                id="email"
                name="email"
                required
                value={formData.email}
                onChange={handleChange}
                className="block w-full px-3 py-2 bg-gray-700 border border-gray-300 rounded-md shadow-sm placeholder-gray-500 focus:outline-none focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm"
              />
            </div>
            <div>
              <label
                htmlFor="number"
                className="block text-sm font-medium text-gray-700"
              >
                Phone Number
              </label>
              <input
                type="text"
                id="number"
                name="number"
                required
                value={formData.number}
                onChange={handleChange}
                className="block w-full px-3 py-2 bg-gray-700 border border-gray-300 rounded-md shadow-sm placeholder-gray-500 focus:outline-none focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm"
              />
            </div>
            <div>
              <label
                htmlFor="message"
                className="block text-sm font-medium text-gray-700"
              >
                Message
              </label>
              <textarea
                id="message"
                name="message"
                required
                value={formData.message}
                onChange={handleChange}
                className="block w-full px-3 py-2 bg-gray-700 border border-gray-300 rounded-md shadow-sm placeholder-gray-500 focus:outline-none focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-gray-800 bg-emerald-600 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 transition duration-150 ease-in-out"
            >
              Send Message
            </button>
          </form>
          <div className="mt-6 flex justify-center space-x-4">
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-700 hover:text-emerald-400 transition duration-300 ease-in-out"
            >
              {" "}
              <img
                src="https://img.icons8.com/color/48/000000/facebook.png"
                alt=""
              />
            </a>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-700 hover:text-emerald-400 transition duration-300 ease-in-out"
            >
              <img
                src="https://img.icons8.com/color/48/000000/instagram-new.png"
                alt=""
              />
            </a>
            <a
              href="https://youtube.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-700 hover:text-emerald-400 transition duration-300 ease-in-out"
            >
              <img
                src="https://img.icons8.com/color/48/000000/youtube.png"
                alt=""
              />
            </a>
            <a
              href="https://twitter.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-700 hover:text-emerald-400 transition duration-300 ease-in-out"
            >
              <img
                src="https://img.icons8.com/color/48/000000/twitter.png"
                alt=""
              />
            </a>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default ContactUsPage;
