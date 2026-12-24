// // // import supabase from "../config/supabase.js";

// // // export async function requireAuth(req, res, next) {
// // //   try {
// // //     const authHeader = req.headers.authorization;

// // //     if (!authHeader?.startsWith("Bearer ")) {
// // //       return res.status(401).json({
// // //         success: false,
// // //         message: "Authentication required",
// // //       });
// // //     }

// // //     const token = authHeader.substring(7);

// // //     const {
// // //       data: { user },
// // //       error,
// // //     } = await supabase.auth.getUser(token);

// // //     if (error || !user) {
// // //       return res.status(401).json({
// // //         success: false,
// // //         message: "Invalid or expired authentication token",
// // //       });
// // //     }

// // //     req.user = user;

// // //     next();
// // //   } catch (error) {
// // //     console.error("Authentication error:", error);

// // //     return res.status(401).json({
// // //       success: false,
// // //       message: "Authentication failed",
// // //     });
// // //   }
// // // }

// // // export async function requireAdmin(req, res, next) {
// // //   try {
// // //     if (!req.user?.id) {
// // //       return res.status(401).json({
// // //         success: false,
// // //         message: "Authentication required",
// // //       });
// // //     }

// // //     const {
// // //       data: profile,
// // //       error,
// // //     } = await supabase
// // //       .from("profiles")
// // //       .select("role")
// // //       .eq("id", req.user.id)
// // //       .single();

// // //     if (error || !profile) {
// // //       return res.status(403).json({
// // //         success: false,
// // //         message: "User profile not found",
// // //       });
// // //     }

// // //     if (profile.role !== "admin") {
// // //       return res.status(403).json({
// // //         success: false,
// // //         message: "Admin access required",
// // //       });
// // //     }

// // //     req.userRole = profile.role;

// // //     next();
// // //   } catch (error) {
// // //     console.error("Admin authorization error:", error);

// // //     return res.status(403).json({
// // //       success: false,
// // //       message: "Unable to verify admin access",
// // //     });
// // //   }
// // // }


// // import supabase from "../config/supabase.js";

// // export async function requireAuth(req, res, next) {
// //   try {
// //     const authHeader = req.headers.authorization;

// //     if (!authHeader?.startsWith("Bearer ")) {
// //       return res.status(401).json({
// //         success: false,
// //         message: "Authentication required",
// //       });
// //     }

// //     const token = authHeader.substring(7);

// //     const {
// //       data: { user },
// //       error,
// //     } = await supabase.auth.getUser(token);

// //     if (error || !user) {
// //       return res.status(401).json({
// //         success: false,
// //         message: "Invalid or expired authentication token",
// //       });
// //     }

// //     req.user = user;

// //     next();
// //   } catch (error) {
// //     console.error("Authentication error:", error);

// //     return res.status(401).json({
// //       success: false,
// //       message: "Authentication failed",
// //     });
// //   }
// // }

// // // Allows guests to continue, but identifies logged-in customers.
// // export async function optionalAuth(req, res, next) {
// //   try {
// //     const authHeader = req.headers.authorization;

// //     if (!authHeader) {
// //       req.user = null;
// //       return next();
// //     }

// //     if (!authHeader.startsWith("Bearer ")) {
// //       return res.status(401).json({
// //         success: false,
// //         message: "Invalid authentication header",
// //       });
// //     }

// //     const token = authHeader.substring(7);

// //     const {
// //       data: { user },
// //       error,
// //     } = await supabase.auth.getUser(token);

// //     if (error || !user) {
// //       return res.status(401).json({
// //         success: false,
// //         message: "Invalid or expired authentication token",
// //       });
// //     }

// //     req.user = user;

// //     next();
// //   } catch (error) {
// //     console.error("Optional authentication error:", error);

// //     return res.status(401).json({
// //       success: false,
// //       message: "Authentication failed",
// //     });
// //   }
// // }

// // export async function requireAdmin(req, res, next) {
// //   try {
// //     if (!req.user?.id) {
// //       return res.status(401).json({
// //         success: false,
// //         message: "Authentication required",
// //       });
// //     }

// //     const {
// //       data: profile,
// //       error,
// //     } = await supabase
// //       .from("profiles")
// //       .select("role")
// //       .eq("id", req.user.id)
// //       .single();

// //     if (error || !profile) {
// //       return res.status(403).json({
// //         success: false,
// //         message: "User profile not found",
// //       });
// //     }

// //     if (profile.role !== "admin") {
// //       return res.status(403).json({
// //         success: false,
// //         message: "Admin access required",
// //       });
// //     }

// //     req.userRole = profile.role;

// //     next();
// //   } catch (error) {
// //     console.error("Admin authorization error:", error);

// //     return res.status(403).json({
// //       success: false,
// //       message: "Unable to verify admin access",
// //     });
// //   }
// // }


// import supabaseAuth from "../config/supabaseAuth.js";
// import supabase from "../config/supabase.js";

// export async function requireAuth(req, res, next) {
//   try {
//     const authHeader = req.headers.authorization;

//     if (!authHeader?.startsWith("Bearer ")) {
//       return res.status(401).json({
//         success: false,
//         message: "Authentication required",
//       });
//     }

//     const token = authHeader.substring(7).trim();

//     if (!token) {
//       return res.status(401).json({
//         success: false,
//         message: "Authentication token is missing",
//       });
//     }

//     const {
//       data: { user },
//       error,
//     } = await supabaseAuth.auth.getUser(token);

//     if (error || !user) {
//       return res.status(401).json({
//         success: false,
//         message: "Invalid or expired authentication token",
//       });
//     }

//     req.user = user;
//     return next();
//   } catch (error) {
//     console.error("Authentication error:", error);

//     return res.status(401).json({
//       success: false,
//       message: "Authentication failed",
//     });
//   }
// }

// export async function optionalAuth(req, res, next) {
//   try {
//     const authHeader = req.headers.authorization;

//     if (!authHeader) {
//       req.user = null;
//       return next();
//     }

//     if (!authHeader.startsWith("Bearer ")) {
//       return res.status(401).json({
//         success: false,
//         message: "Invalid authentication header",
//       });
//     }

//     const token = authHeader.substring(7).trim();

//     if (!token) {
//       return res.status(401).json({
//         success: false,
//         message: "Authentication token is missing",
//       });
//     }

//     const {
//       data: { user },
//       error,
//     } = await supabaseAuth.auth.getUser(token);

//     if (error || !user) {
//       return res.status(401).json({
//         success: false,
//         message: "Invalid or expired authentication token",
//       });
//     }

//     req.user = user;
//     return next();
//   } catch (error) {
//     console.error("Optional authentication error:", error);

//     return res.status(401).json({
//       success: false,
//       message: "Authentication failed",
//     });
//   }
// }

// export async function requireAdmin(req, res, next) {
//   try {
//     if (!req.user?.id) {
//       return res.status(401).json({
//         success: false,
//         message: "Authentication required",
//       });
//     }

//     const {
//       data: profile,
//       error,
//     } = await supabase
//       .from("profiles")
//       .select("role")
//       .eq("id", req.user.id)
//       .single();

//     if (error || !profile) {
//       return res.status(403).json({
//         success: false,
//         message: "User profile not found",
//       });
//     }

//     if (profile.role !== "admin") {
//       return res.status(403).json({
//         success: false,
//         message: "Admin access required",
//       });
//     }

//     req.userRole = profile.role;
//     return next();
//   } catch (error) {
//     console.error("Admin authorization error:", error);

//     return res.status(403).json({
//       success: false,
//       message: "Unable to verify admin access",
//     });
//   }
// }

import supabaseAuth from "../config/supabaseAuth.js";
import supabase from "../config/supabase.js";

// Verify the Supabase access token.
export async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const token = authHeader.substring(7).trim();

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication token is missing",
      });
    }

    const {
      data: { user },
      error,
    } = await supabaseAuth.auth.getUser(token);

    if (error || !user) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired authentication token",
      });
    }

    req.user = user;
    return next();
  } catch (error) {
    console.error("Authentication error:", error);

    return res.status(401).json({
      success: false,
      message: "Authentication failed",
    });
  }
}

// Optional authentication for routes that also allow guests.
export async function optionalAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      req.user = null;
      return next();
    }

    if (!authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication header",
      });
    }

    const token = authHeader.substring(7).trim();

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication token is missing",
      });
    }

    const {
      data: { user },
      error,
    } = await supabaseAuth.auth.getUser(token);

    if (error || !user) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired authentication token",
      });
    }

    req.user = user;
    return next();
  } catch (error) {
    console.error("Optional authentication error:", error);

    return res.status(401).json({
      success: false,
      message: "Authentication failed",
    });
  }
}

// Verify admin privileges using the database profile.
export async function requireAdmin(req, res, next) {
  try {
    if (!req.user?.id) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const {
      data: profile,
      error,
    } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", req.user.id)
      .single();

    if (error || !profile) {
      return res.status(403).json({
        success: false,
        message: "User profile not found",
      });
    }

    if (profile.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Admin access required",
      });
    }

    req.userRole = profile.role;
    return next();
  } catch (error) {
    console.error("Admin authorization error:", error);

    return res.status(403).json({
      success: false,
      message: "Unable to verify admin access",
    });
  }
}