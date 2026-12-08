
"use client";

import { motion, useReducedMotion } from "framer-motion";

const ease = [0.22, 1, 0.36, 1];

const heroSpring = {
  type: "spring",
  stiffness: 75,
  damping: 19,
  mass: 0.85,
};

export function ProductHeroImage({ children, className = "" }) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={
        reduceMotion
          ? false
          : {
              opacity: 0,
              x: -55,
              scale: 0.94,
              rotateY: 5,
            }
      }
      animate={{
        opacity: 1,
        x: 0,
        scale: 1,
        rotateY: 0,
      }}
      transition={
        reduceMotion
          ? { duration: 0 }
          : { ...heroSpring, delay: 0.05 }
      }
      style={{ transformPerspective: 1200 }}
    >
      {children}
    </motion.div>
  );
}

export function ProductInfoReveal({ children, className = "" }) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={
        reduceMotion
          ? false
          : {
              opacity: 0,
              x: 55,
              filter: "blur(5px)",
            }
      }
      animate={{
        opacity: 1,
        x: 0,
        filter: "blur(0px)",
      }}
      transition={
        reduceMotion
          ? { duration: 0 }
          : {
              duration: 0.85,
              delay: 0.08,
              ease,
            }
      }
    >
      {children}
    </motion.div>
  );
}

export function ScrollReveal({
  children,
  className = "",
  delay = 0,
}) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={
        reduceMotion
          ? false
          : {
              opacity: 0,
              y: 32,
              filter: "blur(4px)",
            }
      }
      whileInView={{
        opacity: 1,
        y: 0,
        filter: "blur(0px)",
      }}
      viewport={{
        once: true,
        amount: 0.12,
      }}
      transition={
        reduceMotion
          ? { duration: 0 }
          : {
              duration: 0.7,
              delay,
              ease,
            }
      }
    >
      {children}
    </motion.div>
  );
}

export function StaggerContainer({
  children,
  className = "",
}) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial="hidden"
      animate="visible"
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: reduceMotion ? 0 : 0.075,
            delayChildren: reduceMotion ? 0 : 0.12,
          },
        },
      }}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className = "" }) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      variants={{
        hidden: {
          opacity: reduceMotion ? 1 : 0,
          y: reduceMotion ? 0 : 18,
          filter: reduceMotion ? "blur(0px)" : "blur(3px)",
        },
        visible: {
          opacity: 1,
          y: 0,
          filter: "blur(0px)",
          transition: {
            duration: reduceMotion ? 0 : 0.55,
            ease,
          },
        },
      }}
    >
      {children}
    </motion.div>
  );
}
