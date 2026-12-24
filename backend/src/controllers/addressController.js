// javascript
// import supabase from "../config/supabase.js";

// const ADDRESS_SELECT = `
//   id,
//   user_id,
//   type,
//   name,
//   phone,
//   address,
//   city,
//   state,
//   pincode,
//   is_default,
//   created_at,
//   updated_at
// `;

// function normalizeAddressInput(body = {}) {
//   const clean = (value) =>
//     typeof value === "string" ? value.trim() : "";

//   return {
//     type: clean(body.type).toLowerCase() || "home",
//     name: clean(body.name),
//     phone: clean(body.phone).replace(/\s+/g, ""),
//     address: clean(body.address),
//     city: clean(body.city),
//     state: clean(body.state),
//     pincode: clean(body.pincode),
//     is_default: body.isDefault === true,
//   };
// }

// function validateAddress(address) {
//   const allowedTypes = ["home", "work", "other"];

//   if (!allowedTypes.includes(address.type)) {
//     return "Address type must be home, work, or other.";
//   }

//   if (!address.name) {
//     return "Name is required.";
//   }

//   const normalizedPhone = address.phone.replace(
//     /^\+91/,
//     ""
//   );

//   if (!/^[6-9]\d{9}$/.test(normalizedPhone)) {
//     return "Enter a valid Indian mobile number.";
//   }

//   if (!address.address) {
//     return "Address is required.";
//   }

//   if (!address.city) {
//     return "City is required.";
//   }

//   if (!address.state) {
//     return "State is required.";
//   }

//   if (!/^\d{6}$/.test(address.pincode)) {
//     return "Enter a valid 6-digit Indian PIN code.";
//   }

//   return null;
// }

// function isValidId(id) {
//   return typeof id === "string" && /^\d+$/.test(id);
// }

// async function clearDefaultAddress(userId) {
//   const { error } = await supabase
//     .from("addresses")
//     .update({
//       is_default: false,
//     })
//     .eq("user_id", userId)
//     .eq("is_default", true);

//   if (error) throw error;
// }

// async function getAddresses(req, res) {
//   try {
//     const userId = req.user?.id;

//     if (!userId) {
//       return res.status(401).json({
//         success: false,
//         message: "Authentication required.",
//       });
//     }

//     const { data, error } = await supabase
//       .from("addresses")
//       .select(ADDRESS_SELECT)
//       .eq("user_id", userId)
//       .order("is_default", {
//         ascending: false,
//       })
//       .order("created_at", {
//         ascending: false,
//       });

//     if (error) throw error;

//     return res.json({
//       success: true,
//       addresses: data || [],
//     });
//   } catch (error) {
//     console.error("Get addresses error:", error);

//     return res.status(500).json({
//       success: false,
//       message: "Failed to fetch addresses.",
//     });
//   }
// }

// async function getAddressById(req, res) {
//   try {
//     const userId = req.user?.id;
//     const { id } = req.params;

//     if (!userId) {
//       return res.status(401).json({
//         success: false,
//         message: "Authentication required.",
//       });
//     }

//     if (!isValidId(id)) {
//       return res.status(400).json({
//         success: false,
//         message: "Invalid address ID.",
//       });
//     }

//     const { data, error } = await supabase
//       .from("addresses")
//       .select(ADDRESS_SELECT)
//       .eq("id", id)
//       .eq("user_id", userId)
//       .maybeSingle();

//     if (error) throw error;

//     if (!data) {
//       return res.status(404).json({
//         success: false,
//         message: "Address not found.",
//       });
//     }

//     return res.json({
//       success: true,
//       address: data,
//     });
//   } catch (error) {
//     console.error("Get address by ID error:", error);

//     return res.status(500).json({
//       success: false,
//       message: "Failed to fetch address.",
//     });
//   }
// }

// async function createAddress(req, res) {
//   try {
//     const userId = req.user?.id;

//     if (!userId) {
//       return res.status(401).json({
//         success: false,
//         message: "Authentication required.",
//       });
//     }

//     const addressData = normalizeAddressInput(req.body);
//     const validationError = validateAddress(addressData);

//     if (validationError) {
//       return res.status(400).json({
//         success: false,
//         message: validationError,
//       });
//     }

//     const { data: existingAddresses, error: existingError } =
//       await supabase
//         .from("addresses")
//         .select("id, is_default")
//         .eq("user_id", userId);

//     if (existingError) throw existingError;

//     const previousDefault = existingAddresses?.find(
//       (item) => item.is_default
//     );

//     const shouldBeDefault =
//       addressData.is_default ||
//       !existingAddresses?.length;

//     if (shouldBeDefault && previousDefault) {
//       await clearDefaultAddress(userId);
//     }

//     const { data, error } = await supabase
//       .from("addresses")
//       .insert({
//         user_id: userId,
//         type: addressData.type,
//         name: addressData.name,
//         phone: addressData.phone,
//         address: addressData.address,
//         city: addressData.city,
//         state: addressData.state,
//         pincode: addressData.pincode,
//         is_default: shouldBeDefault,
//       })
//       .select(ADDRESS_SELECT)
//       .single();

//     if (error) {
//       if (shouldBeDefault && previousDefault) {
//         const { error: restoreError } = await supabase
//           .from("addresses")
//           .update({ is_default: true })
//           .eq("id", previousDefault.id)
//           .eq("user_id", userId);

//         if (restoreError) {
//           console.error(
//             "Restore previous default address error:",
//             restoreError
//           );
//         }
//       }

//       throw error;
//     }

//     return res.status(201).json({
//       success: true,
//       message: "Address created successfully.",
//       address: data,
//     });
//   } catch (error) {
//     console.error("Create address error:", error);

//     return res.status(500).json({
//       success: false,
//       message: "Failed to create address.",
//     });
//   }
// }

// async function updateAddress(req, res) {
//   try {
//     const userId = req.user?.id;
//     const { id } = req.params;

//     if (!userId) {
//       return res.status(401).json({
//         success: false,
//         message: "Authentication required.",
//       });
//     }

//     if (!isValidId(id)) {
//       return res.status(400).json({
//         success: false,
//         message: "Invalid address ID.",
//       });
//     }

//     const addressData = normalizeAddressInput(req.body);
//     const validationError = validateAddress(addressData);

//     if (validationError) {
//       return res.status(400).json({
//         success: false,
//         message: validationError,
//       });
//     }

//     const { data: existing, error: findError } =
//       await supabase
//         .from("addresses")
//         .select("id, is_default")
//         .eq("id", id)
//         .eq("user_id", userId)
//         .maybeSingle();

//     if (findError) throw findError;

//     if (!existing) {
//       return res.status(404).json({
//         success: false,
//         message: "Address not found.",
//       });
//     }

//     const { data: previousDefault, error: defaultError } =
//       await supabase
//         .from("addresses")
//         .select("id")
//         .eq("user_id", userId)
//         .eq("is_default", true)
//         .maybeSingle();

//     if (defaultError) throw defaultError;

//     if (addressData.is_default && !existing.is_default) {
//       await clearDefaultAddress(userId);
//     }

//     const { data, error } = await supabase
//       .from("addresses")
//       .update({
//         type: addressData.type,
//         name: addressData.name,
//         phone: addressData.phone,
//         address: addressData.address,
//         city: addressData.city,
//         state: addressData.state,
//         pincode: addressData.pincode,
//         is_default: addressData.is_default,
//         updated_at: new Date().toISOString(),
//       })
//       .eq("id", id)
//       .eq("user_id", userId)
//       .select(ADDRESS_SELECT)
//       .single();

//     if (error) {
//       if (
//         addressData.is_default &&
//         previousDefault &&
//         previousDefault.id !== id
//       ) {
//         const { error: restoreError } = await supabase
//           .from("addresses")
//           .update({ is_default: true })
//           .eq("id", previousDefault.id)
//           .eq("user_id", userId);

//         if (restoreError) {
//           console.error(
//             "Restore previous default address error:",
//             restoreError
//           );
//         }
//       }

//       throw error;
//     }

//     return res.json({
//       success: true,
//       message: "Address updated successfully.",
//       address: data,
//     });
//   } catch (error) {
//     console.error("Update address error:", error);

//     return res.status(500).json({
//       success: false,
//       message: "Failed to update address.",
//     });
//   }
// }

// async function deleteAddress(req, res) {
//   try {
//     const userId = req.user?.id;
//     const { id } = req.params;

//     if (!userId) {
//       return res.status(401).json({
//         success: false,
//         message: "Authentication required.",
//       });
//     }

//     if (!isValidId(id)) {
//       return res.status(400).json({
//         success: false,
//         message: "Invalid address ID.",
//       });
//     }

//     const { data: address, error: findError } =
//       await supabase
//         .from("addresses")
//         .select("id, is_default")
//         .eq("id", id)
//         .eq("user_id", userId)
//         .maybeSingle();

//     if (findError) throw findError;

//     if (!address) {
//       return res.status(404).json({
//         success: false,
//         message: "Address not found.",
//       });
//     }

//     const { error: deleteError } = await supabase
//       .from("addresses")
//       .delete()
//       .eq("id", id)
//       .eq("user_id", userId);

//     if (deleteError) throw deleteError;

//     if (address.is_default) {
//       const { data: nextAddress, error: nextError } =
//         await supabase
//           .from("addresses")
//           .select("id")
//           .eq("user_id", userId)
//           .order("created_at", {
//             ascending: false,
//           })
//           .limit(1)
//           .maybeSingle();

//       if (nextError) throw nextError;

//       if (nextAddress) {
//         const { error: promoteError } = await supabase
//           .from("addresses")
//           .update({
//             is_default: true,
//             updated_at: new Date().toISOString(),
//           })
//           .eq("id", nextAddress.id)
//           .eq("user_id", userId);

//         if (promoteError) throw promoteError;
//       }
//     }

//     return res.json({
//       success: true,
//       message: "Address deleted successfully.",
//     });
//   } catch (error) {
//     console.error("Delete address error:", error);

//     return res.status(500).json({
//       success: false,
//       message: "Failed to delete address.",
//     });
//   }
// }

// async function setDefaultAddress(req, res) {
//   try {
//     const userId = req.user?.id;
//     const { id } = req.params;

//     if (!userId) {
//       return res.status(401).json({
//         success: false,
//         message: "Authentication required.",
//       });
//     }

//     if (!isValidId(id)) {
//       return res.status(400).json({
//         success: false,
//         message: "Invalid address ID.",
//       });
//     }

//     const { data: address, error: findError } =
//       await supabase
//         .from("addresses")
//         .select("id, is_default")
//         .eq("id", id)
//         .eq("user_id", userId)
//         .maybeSingle();

//     if (findError) throw findError;

//     if (!address) {
//       return res.status(404).json({
//         success: false,
//         message: "Address not found.",
//       });
//     }

//     if (address.is_default) {
//       const { data, error } = await supabase
//         .from("addresses")
//         .select(ADDRESS_SELECT)
//         .eq("id", id)
//         .eq("user_id", userId)
//         .single();

//       if (error) throw error;

//       return res.json({
//         success: true,
//         message: "This address is already the default.",
//         address: data,
//       });
//     }

//     const { data: previousDefault, error: defaultError } =
//       await supabase
//         .from("addresses")
//         .select("id")
//         .eq("user_id", userId)
//         .eq("is_default", true)
//         .maybeSingle();

//     if (defaultError) throw defaultError;

//     await clearDefaultAddress(userId);

//     const { data: updatedAddress, error } = await supabase
//       .from("addresses")
//       .update({
//         is_default: true,
//         updated_at: new Date().toISOString(),
//       })
//       .eq("id", id)
//       .eq("user_id", userId)
//       .select(ADDRESS_SELECT)
//       .single();

//     if (error) {
//       if (previousDefault) {
//         const { error: restoreError } = await supabase
//           .from("addresses")
//           .update({ is_default: true })
//           .eq("id", previousDefault.id)
//           .eq("user_id", userId);

//         if (restoreError) {
//           console.error(
//             "Restore previous default address error:",
//             restoreError
//           );
//         }
//       }

//       throw error;
//     }

//     return res.json({
//       success: true,
//       message: "Default address updated successfully.",
//       address: updatedAddress,
//     });
//   } catch (error) {
//     console.error("Set default address error:", error);

//     return res.status(500).json({
//       success: false,
//       message: "Failed to set default address.",
//     });
//   }
// }

// export {
//   getAddresses,
//   getAddressById,
//   createAddress,
//   updateAddress,
//   deleteAddress,
//   setDefaultAddress,
// };


import supabase from "../config/supabase.js";

const ADDRESS_SELECT = `
  id,
  user_id,
  type,
  name,
  phone,
  address,
  city,
  state,
  pincode,
  is_default,
  created_at,
  updated_at
`;

function normalizeAddressInput(body = {}) {
  const clean = (value) =>
    typeof value === "string" ? value.trim() : "";

  const rawPhone = clean(body.phone);
  const phoneDigits = rawPhone.replace(/\D/g, "");

  const normalizedPhone =
    phoneDigits.length === 12 && phoneDigits.startsWith("91")
      ? `+${phoneDigits}`
      : phoneDigits;

  return {
    type: clean(body.type).toLowerCase() || "home",
    name: clean(body.name),
    phone: normalizedPhone,
    address: clean(body.address),
    city: clean(body.city),
    state: clean(body.state),
    pincode: clean(body.pincode),
    is_default: body.isDefault === true,
  };
}

function validateAddress(address) {
  const allowedTypes = ["home", "work", "other"];

  if (!allowedTypes.includes(address.type)) {
    return "Address type must be home, work, or other.";
  }

  if (!address.name) {
    return "Name is required.";
  }

  const normalizedPhone = address.phone.replace(/^\+91/, "");

  if (!/^[6-9]\d{9}$/.test(normalizedPhone)) {
    return "Enter a valid Indian mobile number.";
  }

  if (!address.address) {
    return "Address is required.";
  }

  if (!address.city) {
    return "City is required.";
  }

  if (!address.state) {
    return "State is required.";
  }

  if (!/^\d{6}$/.test(address.pincode)) {
    return "Enter a valid 6-digit Indian PIN code.";
  }

  return null;
}

function isValidId(id) {
  return typeof id === "string" && /^\d+$/.test(id);
}

async function clearDefaultAddress(userId) {
  const { error } = await supabase
    .from("addresses")
    .update({
      is_default: false,
    })
    .eq("user_id", userId)
    .eq("is_default", true);

  if (error) throw error;
}

async function getAddresses(req, res) {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const { data, error } = await supabase
      .from("addresses")
      .select(ADDRESS_SELECT)
      .eq("user_id", userId)
      .order("is_default", { ascending: false })
      .order("created_at", { ascending: false });

    if (error) throw error;

    return res.json({
      success: true,
      addresses: data || [],
    });
  } catch (error) {
    console.error("Get addresses error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch addresses.",
    });
  }
}

async function getAddressById(req, res) {
  try {
    const userId = req.user?.id;
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid address ID.",
      });
    }

    const { data, error } = await supabase
      .from("addresses")
      .select(ADDRESS_SELECT)
      .eq("id", id)
      .eq("user_id", userId)
      .maybeSingle();

    if (error) throw error;

    if (!data) {
      return res.status(404).json({
        success: false,
        message: "Address not found.",
      });
    }

    return res.json({
      success: true,
      address: data,
    });
  } catch (error) {
    console.error("Get address by ID error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch address.",
    });
  }
}

async function createAddress(req, res) {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const addressData = normalizeAddressInput(req.body);
    const validationError = validateAddress(addressData);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const { data: existingAddresses, error: existingError } =
      await supabase
        .from("addresses")
        .select("id, is_default")
        .eq("user_id", userId);

    if (existingError) throw existingError;

    const previousDefault = existingAddresses?.find(
      (item) => item.is_default
    );

    const shouldBeDefault =
      addressData.is_default || !existingAddresses?.length;

    if (shouldBeDefault && previousDefault) {
      await clearDefaultAddress(userId);
    }

    const { data, error } = await supabase
      .from("addresses")
      .insert({
        user_id: userId,
        type: addressData.type,
        name: addressData.name,
        phone: addressData.phone,
        address: addressData.address,
        city: addressData.city,
        state: addressData.state,
        pincode: addressData.pincode,
        is_default: shouldBeDefault,
      })
      .select(ADDRESS_SELECT)
      .single();

    if (error) {
      if (shouldBeDefault && previousDefault) {
        const { error: restoreError } = await supabase
          .from("addresses")
          .update({ is_default: true })
          .eq("id", previousDefault.id)
          .eq("user_id", userId);

        if (restoreError) {
          console.error(
            "Restore previous default address error:",
            restoreError
          );
        }
      }

      throw error;
    }

    return res.status(201).json({
      success: true,
      message: "Address created successfully.",
      address: data,
    });
  } catch (error) {
    console.error("Create address error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create address.",
    });
  }
}

async function updateAddress(req, res) {
  try {
    const userId = req.user?.id;
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid address ID.",
      });
    }

    const addressData = normalizeAddressInput(req.body);
    const validationError = validateAddress(addressData);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const { data: existing, error: findError } = await supabase
      .from("addresses")
      .select("id, is_default")
      .eq("id", id)
      .eq("user_id", userId)
      .maybeSingle();

    if (findError) throw findError;

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Address not found.",
      });
    }

    const { data: previousDefault, error: defaultError } =
      await supabase
        .from("addresses")
        .select("id")
        .eq("user_id", userId)
        .eq("is_default", true)
        .maybeSingle();

    if (defaultError) throw defaultError;

    const shouldBeDefault =
      addressData.is_default || existing.is_default;

    if (shouldBeDefault && !existing.is_default) {
      await clearDefaultAddress(userId);
    }

    const { data, error } = await supabase
      .from("addresses")
      .update({
        type: addressData.type,
        name: addressData.name,
        phone: addressData.phone,
        address: addressData.address,
        city: addressData.city,
        state: addressData.state,
        pincode: addressData.pincode,
        is_default: shouldBeDefault,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .eq("user_id", userId)
      .select(ADDRESS_SELECT)
      .single();

    if (error) {
      if (
        shouldBeDefault &&
        previousDefault &&
        previousDefault.id !== id
      ) {
        const { error: restoreError } = await supabase
          .from("addresses")
          .update({ is_default: true })
          .eq("id", previousDefault.id)
          .eq("user_id", userId);

        if (restoreError) {
          console.error(
            "Restore previous default address error:",
            restoreError
          );
        }
      }

      throw error;
    }

    return res.json({
      success: true,
      message: "Address updated successfully.",
      address: data,
    });
  } catch (error) {
    console.error("Update address error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update address.",
    });
  }
}

async function deleteAddress(req, res) {
  try {
    const userId = req.user?.id;
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid address ID.",
      });
    }

    const { data: address, error: findError } = await supabase
      .from("addresses")
      .select("id, is_default")
      .eq("id", id)
      .eq("user_id", userId)
      .maybeSingle();

    if (findError) throw findError;

    if (!address) {
      return res.status(404).json({
        success: false,
        message: "Address not found.",
      });
    }

    const { error: deleteError } = await supabase
      .from("addresses")
      .delete()
      .eq("id", id)
      .eq("user_id", userId);

    if (deleteError) throw deleteError;

    if (address.is_default) {
      const { data: nextAddress, error: nextError } =
        await supabase
          .from("addresses")
          .select("id")
          .eq("user_id", userId)
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle();

      if (nextError) throw nextError;

      if (nextAddress) {
        const { error: promoteError } = await supabase
          .from("addresses")
          .update({
            is_default: true,
            updated_at: new Date().toISOString(),
          })
          .eq("id", nextAddress.id)
          .eq("user_id", userId);

        if (promoteError) throw promoteError;
      }
    }

    return res.json({
      success: true,
      message: "Address deleted successfully.",
    });
  } catch (error) {
    console.error("Delete address error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete address.",
    });
  }
}

async function setDefaultAddress(req, res) {
  try {
    const userId = req.user?.id;
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid address ID.",
      });
    }

    const { data: address, error: findError } = await supabase
      .from("addresses")
      .select("id, is_default")
      .eq("id", id)
      .eq("user_id", userId)
      .maybeSingle();

    if (findError) throw findError;

    if (!address) {
      return res.status(404).json({
        success: false,
        message: "Address not found.",
      });
    }

    if (address.is_default) {
      const { data, error } = await supabase
        .from("addresses")
        .select(ADDRESS_SELECT)
        .eq("id", id)
        .eq("user_id", userId)
        .single();

      if (error) throw error;

      return res.json({
        success: true,
        message: "This address is already the default.",
        address: data,
      });
    }

    const { data: previousDefault, error: defaultError } =
      await supabase
        .from("addresses")
        .select("id")
        .eq("user_id", userId)
        .eq("is_default", true)
        .maybeSingle();

    if (defaultError) throw defaultError;

    await clearDefaultAddress(userId);

    const { data: updatedAddress, error } = await supabase
      .from("addresses")
      .update({
        is_default: true,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .eq("user_id", userId)
      .select(ADDRESS_SELECT)
      .single();

    if (error) {
      if (previousDefault) {
        const { error: restoreError } = await supabase
          .from("addresses")
          .update({ is_default: true })
          .eq("id", previousDefault.id)
          .eq("user_id", userId);

        if (restoreError) {
          console.error(
            "Restore previous default address error:",
            restoreError
          );
        }
      }

      throw error;
    }

    return res.json({
      success: true,
      message: "Default address updated successfully.",
      address: updatedAddress,
    });
  } catch (error) {
    console.error("Set default address error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to set default address.",
    });
  }
}

export {
  getAddresses,
  getAddressById,
  createAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
};
