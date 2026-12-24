// // import { createClient } from "@supabase/supabase-js";

// // const supabaseUrl = process.env.SUPABASE_URL;
// // const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

// // if (!supabaseUrl) {
// //   throw new Error("SUPABASE_URL is missing");
// // }

// // if (!supabaseAnonKey) {
// //   throw new Error("SUPABASE_ANON_KEY is missing");
// // }

// // const supabaseAuth = createClient(
// //   supabaseUrl,
// //   supabaseAnonKey,
// //   {
// //     auth: {
// //       autoRefreshToken: false,
// //       persistSession: false,
// //       detectSessionInUrl: false,
// //     },
// //   }
// // );

// // export default supabaseAuth;


// import { createClient } from "@supabase/supabase-js";

// const supabaseUrl = process.env.SUPABASE_URL;
// const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

// if (!supabaseUrl) {
//   throw new Error("SUPABASE_URL is missing");
// }

// if (!supabaseAnonKey) {
//   throw new Error("SUPABASE_ANON_KEY is missing");
// }

// const supabaseAuth = createClient(
//   supabaseUrl,
//   supabaseAnonKey,
//   {
//     auth: {
//       autoRefreshToken: false,
//       persistSession: false,
//       detectSessionInUrl: false,
//     },
//   }
// );

// export default supabaseAuth;


import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl) {
  throw new Error("SUPABASE_URL is missing");
}

if (!supabaseAnonKey) {
  throw new Error("SUPABASE_ANON_KEY is missing");
}

const supabaseAuth = createClient(
  supabaseUrl,
  supabaseAnonKey,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
    },
  }
);

export default supabaseAuth;