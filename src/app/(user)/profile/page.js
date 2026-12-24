// "use client";

// import { useCallback, useEffect, useState } from "react";
// import { useRouter } from "next/navigation";
// import Link from "next/link";

// import {
//   UserRound,
//   UserRoundPen,
//   MapPin,
//   Package,
//   LogOut,
//   ChevronRight,
//   Plus,
//   Pencil,
//   Trash2,
//   Star,
//   House,
//   BriefcaseBusiness,
//   MapPinned,
//   Check,
//   X,
//   Save,
//   Mail,
//   Phone,
//   LoaderCircle,
//   ShieldCheck,
//   ArrowLeft,
// } from "lucide-react";

// import useAuth from "@/hooks/useAuth";
// import useProfile from "@/hooks/useProfile";

// import {
//   get,
//   post,
//   put,
//   patch,
//   remove,
// } from "@/lib/api";

// import "./profile.css";

// const navigationItems = [
//   {
//     id: "profile",
//     label: "My Profile",
//     description: "Your personal information",
//     icon: UserRound,
//   },
//   {
//     id: "edit",
//     label: "Edit Profile",
//     description: "Update your details",
//     icon: UserRoundPen,
//   },
//   {
//     id: "addresses",
//     label: "Saved Addresses",
//     description: "Manage delivery addresses",
//     icon: MapPin,
//   },
// ];

// function SectionHeading({ eyebrow, title, description, action }) {
//   return (
//     <div className="account-section-heading">
//       <div>
//         {eyebrow && (
//           <span className="account-eyebrow">{eyebrow}</span>
//         )}

//         <h2>{title}</h2>

//         {description && <p>{description}</p>}
//       </div>

//       {action && (
//         <div className="account-heading-action">
//           {action}
//         </div>
//       )}
//     </div>
//   );
// }

// function FormField({
//   label,
//   value,
//   onChange,
//   type = "text",
//   placeholder,
//   disabled = false,
//   required = false,
//   hint,
// }) {
//   return (
//     <div className="account-field">
//       <label>
//         {label}
//         {required && <span className="required-mark"> *</span>}
//       </label>

//       <input
//         type={type}
//         value={value}
//         onChange={onChange}
//         placeholder={placeholder || `Enter ${label.toLowerCase()}`}
//         disabled={disabled}
//         required={required}
//       />

//       {hint && <small>{hint}</small>}
//     </div>
//   );
// }

// function EmptyState({ icon: Icon, title, description, action }) {
//   return (
//     <div className="account-empty-state">
//       <div className="account-empty-icon">
//         <Icon size={27} strokeWidth={1.6} />
//       </div>

//       <h3>{title}</h3>
//       <p>{description}</p>

//       {action && action}
//     </div>
//   );
// }

// function ProfilePageHeader({ title, subtitle }) {
//   return (
//     <div className="account-page-heading">
//       <span className="account-eyebrow">MY ACCOUNT</span>
//       <h1>{title}</h1>
//       <p>{subtitle}</p>
//     </div>
//   );
// }

// export default function ProfilePage() {
//   const router = useRouter();

//   const {
//     user,
//     logout,
//     isAuthenticated,
//     loading: authLoading,
//   } = useAuth();

//   const {
//     profile,
//     loading: profileLoading,
//     error: profileError,
//     fetchProfile,
//     updateProfile: saveProfile,
//   } = useProfile();

//   const [activeSection, setActiveSection] = useState("profile");

//   const [profileReady, setProfileReady] = useState(false);
//   const [profileSaving, setProfileSaving] = useState(false);
//   const [profileMessage, setProfileMessage] = useState("");
//   const [profileErrorMessage, setProfileErrorMessage] = useState("");

//   const [profileForm, setProfileForm] = useState({
//     firstName: "",
//     lastName: "",
//     phone: "",
//     email: "",
//   });

//   const [addresses, setAddresses] = useState([]);
//   const [addressLoading, setAddressLoading] = useState(false);
//   const [addressSaving, setAddressSaving] = useState(false);
//   const [addressActionId, setAddressActionId] = useState(null);
//   const [addressError, setAddressError] = useState("");
//   const [addressMessage, setAddressMessage] = useState("");

//   const [showAddressForm, setShowAddressForm] = useState(false);
//   const [editingAddressId, setEditingAddressId] = useState(null);

//   const [addressForm, setAddressForm] = useState({
//     type: "home",
//     name: "",
//     phone: "",
//     address: "",
//     city: "",
//     state: "",
//     pincode: "",
//     isDefault: false,
//   });

//   /*
//    * AUTHENTICATION
//    */

//   useEffect(() => {
//     if (!authLoading && !isAuthenticated) {
//       router.replace(
//         `/login?redirect=${encodeURIComponent("/profile")}`
//       );
//     }
//   }, [authLoading, isAuthenticated, router]);

//   /*
//    * LOAD PROFILE
//    */

//   useEffect(() => {
//     if (!isAuthenticated) {
//       return;
//     }

//     let mounted = true;

//     const loadProfile = async () => {
//       setProfileReady(false);

//       try {
//         await fetchProfile();
//       } catch (error) {
//         console.error("Profile loading error:", error);

//         if (mounted) {
//           setProfileErrorMessage(
//             error?.message || "Unable to load your profile."
//           );
//         }
//       } finally {
//         if (mounted) {
//           setProfileReady(true);
//         }
//       }
//     };

//     loadProfile();

//     return () => {
//       mounted = false;
//     };
//   }, [isAuthenticated, fetchProfile]);

//   /*
//    * POPULATE PROFILE FORM
//    */

//   useEffect(() => {
//     if (!isAuthenticated) {
//       return;
//     }

//     const metadata = user?.user_metadata || {};

//     const firstName =
//       profile?.firstName ??
//       metadata.first_name ??
//       "";

//     const lastName =
//       profile?.lastName ??
//       metadata.last_name ??
//       "";

//     const phone =
//       profile?.mobile ??
//       metadata.mobile ??
//       "";

//     setProfileForm({
//       firstName,
//       lastName,
//       phone,
//       email: user?.email || profile?.email || "",
//     });
//   }, [profile, user, isAuthenticated]);

//   /*
//    * LOAD ADDRESSES
//    */

//   const loadAddresses = useCallback(async () => {
//     setAddressLoading(true);
//     setAddressError("");

//     try {
//       const response = await get("/addresses");

//       const addressList =
//         response?.addresses ||
//         response?.data?.addresses ||
//         [];

//       setAddresses(
//         Array.isArray(addressList) ? addressList : []
//       );
//     } catch (error) {
//       console.error("Load addresses error:", error);

//       setAddressError(
//         error?.message || "Unable to load your saved addresses."
//       );
//     } finally {
//       setAddressLoading(false);
//     }
//   }, []);

//   useEffect(() => {
//     if (isAuthenticated) {
//       loadAddresses();
//     }
//   }, [isAuthenticated, loadAddresses]);

//   /*
//    * PROFILE FORM
//    */

//   const updateProfileField = (field, value) => {
//     setProfileForm((previous) => ({
//       ...previous,
//       [field]: value,
//     }));

//     setProfileMessage("");
//     setProfileErrorMessage("");
//   };

//   const fullName = [
//     profileForm.firstName,
//     profileForm.lastName,
//   ]
//     .filter(Boolean)
//     .join(" ")
//     .trim();

//   const initials =
//     `${profileForm.firstName?.[0] || ""}${
//       profileForm.lastName?.[0] || ""
//     }`.toUpperCase() || "U";

//   const handleSaveProfile = async (event) => {
//     event.preventDefault();

//     setProfileSaving(true);
//     setProfileMessage("");
//     setProfileErrorMessage("");

//     const firstName = profileForm.firstName.trim();
//     const lastName = profileForm.lastName.trim();
//     const mobile = profileForm.phone.trim();

//     if (!firstName) {
//       setProfileErrorMessage("Please enter your first name.");
//       setProfileSaving(false);
//       return;
//     }

//     try {
//       await saveProfile({
//         firstName,
//         lastName,
//         mobile,
//       });

//       setProfileForm((previous) => ({
//         ...previous,
//         firstName,
//         lastName,
//         phone: mobile,
//       }));

//       setProfileMessage("Your profile has been updated successfully.");

//       setActiveSection("profile");
//     } catch (error) {
//       console.error("Save profile error:", error);

//       setProfileErrorMessage(
//         error?.message || "Unable to update your profile."
//       );
//     } finally {
//       setProfileSaving(false);
//     }
//   };

//   /*
//    * ADDRESS FORM
//    */

//   const resetAddressForm = () => {
//     setEditingAddressId(null);

//     setAddressForm({
//       type: "home",
//       name: fullName,
//       phone: profileForm.phone,
//       address: "",
//       city: "",
//       state: "",
//       pincode: "",
//       isDefault: addresses.length === 0,
//     });

//     setAddressError("");
//     setAddressMessage("");
//     setShowAddressForm(false);
//   };

//   const openAddressForm = () => {
//     setEditingAddressId(null);

//     setAddressForm({
//       type: "home",
//       name: fullName,
//       phone: profileForm.phone,
//       address: "",
//       city: "",
//       state: "",
//       pincode: "",
//       isDefault: addresses.length === 0,
//     });

//     setAddressError("");
//     setAddressMessage("");
//     setShowAddressForm(true);
//   };

//   const handleAddressChange = (field, value) => {
//     setAddressForm((previous) => ({
//       ...previous,
//       [field]: value,
//     }));
//   };

//   const handleEditAddress = (address) => {
//     setEditingAddressId(address.id);

//     setAddressForm({
//       type: address.type || "home",
//       name: address.name || "",
//       phone: address.phone || "",
//       address: address.address || "",
//       city: address.city || "",
//       state: address.state || "",
//       pincode: address.pincode || "",
//       isDefault: Boolean(address.is_default),
//     });

//     setAddressError("");
//     setAddressMessage("");
//     setShowAddressForm(true);

//     window.scrollTo({
//       top: 0,
//       behavior: "smooth",
//     });
//   };

//   const handleSaveAddress = async (event) => {
//     event.preventDefault();

//     setAddressError("");
//     setAddressMessage("");

//     const payload = {
//       type: addressForm.type,
//       name: addressForm.name.trim(),
//       phone: addressForm.phone.trim(),
//       address: addressForm.address.trim(),
//       city: addressForm.city.trim(),
//       state: addressForm.state.trim(),
//       pincode: addressForm.pincode.trim(),
//       isDefault: addressForm.isDefault,
//     };

//     if (
//       !payload.name ||
//       !payload.phone ||
//       !payload.address ||
//       !payload.city ||
//       !payload.state ||
//       !payload.pincode
//     ) {
//       setAddressError("Please complete all required address fields.");
//       return;
//     }

//     setAddressSaving(true);

//     try {
//       if (editingAddressId !== null) {
//         await put(
//           `/addresses/${editingAddressId}`,
//           payload
//         );
//       } else {
//         await post("/addresses", payload);
//       }

//       await loadAddresses();

//       setEditingAddressId(null);
//       setShowAddressForm(false);

//       setAddressMessage(
//         editingAddressId !== null
//           ? "Address updated successfully."
//           : "Address added successfully."
//       );

//       setAddressForm({
//         type: "home",
//         name: fullName,
//         phone: profileForm.phone,
//         address: "",
//         city: "",
//         state: "",
//         pincode: "",
//         isDefault: false,
//       });
//     } catch (error) {
//       console.error("Save address error:", error);

//       setAddressError(
//         error?.message || "Unable to save this address."
//       );
//     } finally {
//       setAddressSaving(false);
//     }
//   };

//   /*
//    * DELETE ADDRESS
//    */

//   const handleDeleteAddress = async (addressId) => {
//     const confirmed = window.confirm(
//       "Are you sure you want to delete this saved address?"
//     );

//     if (!confirmed) {
//       return;
//     }

//     setAddressActionId(addressId);
//     setAddressError("");
//     setAddressMessage("");

//     try {
//       await remove(`/addresses/${addressId}`);

//       await loadAddresses();

//       setAddressMessage("Address deleted successfully.");
//     } catch (error) {
//       console.error("Delete address error:", error);

//       setAddressError(
//         error?.message || "Unable to delete this address."
//       );
//     } finally {
//       setAddressActionId(null);
//     }
//   };

//   /*
//    * SET DEFAULT ADDRESS
//    */

//   const handleSetDefaultAddress = async (addressId) => {
//     setAddressActionId(addressId);
//     setAddressError("");
//     setAddressMessage("");

//     try {
//       await patch(`/addresses/${addressId}/default`);

//       await loadAddresses();

//       setAddressMessage("Default address updated successfully.");
//     } catch (error) {
//       console.error("Set default address error:", error);

//       setAddressError(
//         error?.message || "Unable to update the default address."
//       );
//     } finally {
//       setAddressActionId(null);
//     }
//   };

//   /*
//    * LOGOUT
//    */

//   const handleLogout = async () => {
//     try {
//       await logout();
//       router.replace("/home");
//     } catch (error) {
//       console.error("Logout error:", error);

//       window.alert(
//         error?.message || "Unable to log out. Please try again."
//       );
//     }
//   };

//   /*
//    * LOADING
//    */

//   if (
//     authLoading ||
//     (!isAuthenticated && !authLoading) ||
//     !profileReady ||
//     profileLoading
//   ) {
//     const message =
//       !authLoading && !isAuthenticated
//         ? "Redirecting to login"
//         : "Loading your account";

//     return (
//       <main className="account-loading-page">
//         <div className="account-loading-content">
//           <LoaderCircle
//             size={34}
//             className="account-spinner"
//           />

//           <h2>{message}</h2>

//           <p>
//             Please wait while we load your account information.
//           </p>
//         </div>
//       </main>
//     );
//   }

//   /*
//    * PROFILE OVERVIEW
//    */

//   const renderProfile = () => (
//     <>
//       <ProfilePageHeader
//         title="My Profile"
//         subtitle="Your account information and personal details."
//       />

//       {profileMessage && (
//         <div className="account-alert account-alert-success">
//           <Check size={17} />
//           {profileMessage}
//         </div>
//       )}

//       {profileErrorMessage && (
//         <div className="account-alert account-alert-error">
//           {profileErrorMessage}
//         </div>
//       )}

//       {profileError && (
//         <div className="account-alert account-alert-error">
//           We could not refresh your profile from the server.
//           Please try again.
//         </div>
//       )}

//       <section className="account-profile-banner">
//         <div className="account-profile-avatar">
//           {initials}
//         </div>

//         <div className="account-profile-banner-details">
//           <span className="account-profile-label">
//             CUSTOMER ACCOUNT
//           </span>

//           <h2>{fullName || "Your Profile"}</h2>

//           <p>{profileForm.email || "Email not available"}</p>
//         </div>

//         <button
//           type="button"
//           className="account-primary-button"
//           onClick={() => {
//             setProfileMessage("");
//             setProfileErrorMessage("");
//             setActiveSection("edit");
//           }}
//         >
//           <Pencil size={16} />
//           Edit Profile
//         </button>
//       </section>

//       <section className="account-panel">
//         <SectionHeading
//           eyebrow="PERSONAL DETAILS"
//           title="Personal Information"
//           description="The information associated with your customer account."
//         />

//         <div className="account-information-grid">
//           <div className="account-information-item">
//             <span>
//               <UserRound size={16} />
//               Full Name
//             </span>

//             <strong>{fullName || "Not provided"}</strong>
//           </div>

//           <div className="account-information-item">
//             <span>
//               <Mail size={16} />
//               Email Address
//             </span>

//             <strong>{profileForm.email || "Not available"}</strong>
//           </div>

//           <div className="account-information-item">
//             <span>
//               <Phone size={16} />
//               Mobile Number
//             </span>

//             <strong>{profileForm.phone || "Not provided"}</strong>
//           </div>
//         </div>
//       </section>

//       <section className="account-panel">
//         <SectionHeading
//           eyebrow="ACCOUNT MANAGEMENT"
//           title="Manage Your Account"
//           description="Access your delivery information and order activity."
//         />

//         <div className="account-action-grid">
//           <button
//             type="button"
//             className="account-action-card"
//             onClick={() => setActiveSection("addresses")}
//           >
//             <span className="account-action-icon">
//               <MapPin size={21} />
//             </span>

//             <span className="account-action-content">
//               <strong>Saved Addresses</strong>
//               <small>
//                 {addresses.length} saved{" "}
//                 {addresses.length === 1 ? "address" : "addresses"}
//               </small>
//             </span>

//             <ChevronRight size={19} />
//           </button>

//           <Link
//             href="/orders"
//             className="account-action-card"
//           >
//             <span className="account-action-icon">
//               <Package size={21} />
//             </span>

//             <span className="account-action-content">
//               <strong>My Orders</strong>
//               <small>View your order history</small>
//             </span>

//             <ChevronRight size={19} />
//           </Link>
//         </div>
//       </section>

//       <section className="account-security-note">
//         <ShieldCheck size={21} />

//         <div>
//           <strong>Your account information</strong>
//           <p>
//             Your personal details and saved addresses are associated
//             with your signed-in account.
//           </p>
//         </div>
//       </section>
//     </>
//   );

//   /*
//    * EDIT PROFILE
//    */

//   const renderEditProfile = () => (
//     <>
//       <ProfilePageHeader
//         title="Edit Profile"
//         subtitle="Keep your personal information accurate and up to date."
//       />

//       <section className="account-panel">
//         <SectionHeading
//           eyebrow="PERSONAL DETAILS"
//           title="Update Your Information"
//           description="Changes will be saved to your customer profile."
//         />

//         {profileErrorMessage && (
//           <div className="account-alert account-alert-error">
//             {profileErrorMessage}
//           </div>
//         )}

//         {profileMessage && (
//           <div className="account-alert account-alert-success">
//             <Check size={17} />
//             {profileMessage}
//           </div>
//         )}

//         <form
//           className="account-form"
//           onSubmit={handleSaveProfile}
//         >
//           <div className="account-form-grid">
//             <FormField
//               label="First Name"
//               value={profileForm.firstName}
//               onChange={(event) =>
//                 updateProfileField("firstName", event.target.value)
//               }
//               required
//             />

//             <FormField
//               label="Last Name"
//               value={profileForm.lastName}
//               onChange={(event) =>
//                 updateProfileField("lastName", event.target.value)
//               }
//             />

//             <FormField
//               label="Mobile Number"
//               value={profileForm.phone}
//               onChange={(event) =>
//                 updateProfileField("phone", event.target.value)
//               }
//               type="tel"
//             />

//             <FormField
//               label="Email Address"
//               value={profileForm.email}
//               disabled
//               hint="Your email is managed through your sign-in account."
//             />
//           </div>

//           <div className="account-form-actions">
//             <button
//               type="submit"
//               className="account-primary-button"
//               disabled={profileSaving}
//             >
//               {profileSaving ? (
//                 <LoaderCircle size={17} className="account-spinner" />
//               ) : (
//                 <Save size={17} />
//               )}

//               {profileSaving ? "Saving..." : "Save Changes"}
//             </button>

//             <button
//               type="button"
//               className="account-secondary-button"
//               onClick={() => {
//                 setProfileMessage("");
//                 setProfileErrorMessage("");
//                 setActiveSection("profile");
//               }}
//               disabled={profileSaving}
//             >
//               Cancel
//             </button>
//           </div>
//         </form>
//       </section>
//     </>
//   );

//   /*
//    * ADDRESS FORM
//    */

//   const renderAddressForm = () => (
//     <form
//       className="account-address-form"
//       onSubmit={handleSaveAddress}
//     >
//       <div className="account-address-form-heading">
//         <div>
//           <span className="account-eyebrow">
//             DELIVERY INFORMATION
//           </span>

//           <h3>
//             {editingAddressId !== null
//               ? "Edit Address"
//               : "Add New Address"}
//           </h3>

//           <p>
//             Enter the details where you want your orders delivered.
//           </p>
//         </div>

//         <button
//           type="button"
//           className="account-icon-button"
//           onClick={resetAddressForm}
//           disabled={addressSaving}
//           aria-label="Close address form"
//         >
//           <X size={19} />
//         </button>
//       </div>

//       <div className="account-address-type">
//         <label>Address Type</label>

//         <div className="account-address-type-options">
//           {[
//             { value: "home", label: "Home", icon: House },
//             {
//               value: "work",
//               label: "Work",
//               icon: BriefcaseBusiness,
//             },
//             {
//               value: "other",
//               label: "Other",
//               icon: MapPinned,
//             },
//           ].map((item) => {
//             const Icon = item.icon;
//             const selected = addressForm.type === item.value;

//             return (
//               <button
//                 key={item.value}
//                 type="button"
//                 className={
//                   selected
//                     ? "account-address-type-option selected"
//                     : "account-address-type-option"
//                 }
//                 onClick={() =>
//                   handleAddressChange("type", item.value)
//                 }
//               >
//                 <Icon size={17} />
//                 {item.label}
//               </button>
//             );
//           })}
//         </div>
//       </div>

//       <div className="account-form-grid">
//         <FormField
//           label="Full Name"
//           value={addressForm.name}
//           onChange={(event) =>
//             handleAddressChange("name", event.target.value)
//           }
//           required
//         />

//         <FormField
//           label="Phone Number"
//           type="tel"
//           value={addressForm.phone}
//           onChange={(event) =>
//             handleAddressChange("phone", event.target.value)
//           }
//           required
//         />

//         <FormField
//           label="House / Flat / Building / Street"
//           value={addressForm.address}
//           onChange={(event) =>
//             handleAddressChange("address", event.target.value)
//           }
//           required
//         />

//         <FormField
//           label="City"
//           value={addressForm.city}
//           onChange={(event) =>
//             handleAddressChange("city", event.target.value)
//           }
//           required
//         />

//         <FormField
//           label="State"
//           value={addressForm.state}
//           onChange={(event) =>
//             handleAddressChange("state", event.target.value)
//           }
//           required
//         />

//         <FormField
//           label="PIN Code"
//           value={addressForm.pincode}
//           onChange={(event) =>
//             handleAddressChange("pincode", event.target.value)
//           }
//           required
//         />
//       </div>

//       <label className="account-default-checkbox">
//         <input
//           type="checkbox"
//           checked={addressForm.isDefault}
//           onChange={(event) =>
//             handleAddressChange("isDefault", event.target.checked)
//           }
//         />

//         <span>
//           Set this as my default delivery address
//         </span>
//       </label>

//       <div className="account-form-actions">
//         <button
//           type="submit"
//           className="account-primary-button"
//           disabled={addressSaving}
//         >
//           {addressSaving ? (
//             <LoaderCircle size={17} className="account-spinner" />
//           ) : (
//             <Save size={17} />
//           )}

//           {addressSaving
//             ? "Saving..."
//             : editingAddressId !== null
//             ? "Update Address"
//             : "Save Address"}
//         </button>

//         <button
//           type="button"
//           className="account-secondary-button"
//           onClick={resetAddressForm}
//           disabled={addressSaving}
//         >
//           Cancel
//         </button>
//       </div>
//     </form>
//   );

//   /*
//    * SAVED ADDRESSES
//    */

//   const renderAddresses = () => (
//     <>
//       <ProfilePageHeader
//         title="Saved Addresses"
//         subtitle="Manage the addresses associated with your account."
//       />

//       {addressError && (
//         <div className="account-alert account-alert-error">
//           {addressError}
//         </div>
//       )}

//       {addressMessage && (
//         <div className="account-alert account-alert-success">
//           <Check size={17} />
//           {addressMessage}
//         </div>
//       )}

//       {showAddressForm && renderAddressForm()}

//       <section className="account-panel">
//         <SectionHeading
//           eyebrow="ADDRESS BOOK"
//           title="Your Delivery Addresses"
//           description="Choose and manage where your orders are delivered."
//           action={
//             !showAddressForm ? (
//               <button
//                 type="button"
//                 className="account-primary-button"
//                 onClick={openAddressForm}
//               >
//                 <Plus size={17} />
//                 Add Address
//               </button>
//             ) : null
//           }
//         />

//         {addressLoading ? (
//           <div className="account-inline-loading">
//             <LoaderCircle
//               size={23}
//               className="account-spinner"
//             />
//             Loading your saved addresses...
//           </div>
//         ) : addresses.length === 0 ? (
//           <EmptyState
//             icon={MapPin}
//             title="No saved addresses"
//             description="Add a delivery address to make your checkout process easier."
//             action={
//               !showAddressForm ? (
//                 <button
//                   type="button"
//                   className="account-primary-button"
//                   onClick={openAddressForm}
//                 >
//                   <Plus size={17} />
//                   Add Your First Address
//                 </button>
//               ) : null
//             }
//           />
//         ) : (
//           <div className="account-address-grid">
//             {addresses.map((address) => {
//               const AddressIcon =
//                 address.type === "work"
//                   ? BriefcaseBusiness
//                   : address.type === "other"
//                   ? MapPinned
//                   : House;

//               const isDefault = Boolean(address.is_default);
//               const actionLoading =
//                 addressActionId === address.id;

//               return (
//                 <article
//                   className="account-address-card"
//                   key={address.id}
//                 >
//                   <div className="account-address-card-top">
//                     <div className="account-address-card-type">
//                       <span className="account-address-card-icon">
//                         <AddressIcon size={18} />
//                       </span>

//                       <strong>
//                         {address.type || "Home"}
//                       </strong>
//                     </div>

//                     {isDefault && (
//                       <span className="account-default-badge">
//                         <Star size={13} fill="currentColor" />
//                         Default
//                       </span>
//                     )}
//                   </div>

//                   <div className="account-address-card-details">
//                     <h3>{address.name}</h3>

//                     <p>
//                       {address.address}
//                       {address.city ? `, ${address.city}` : ""}
//                       {address.state ? `, ${address.state}` : ""}
//                       {address.pincode
//                         ? ` - ${address.pincode}`
//                         : ""}
//                     </p>

//                     <span>
//                       <Phone size={14} />
//                       {address.phone}
//                     </span>
//                   </div>

//                   <div className="account-address-card-actions">
//                     {!isDefault && (
//                       <button
//                         type="button"
//                         className="account-set-default-button"
//                         onClick={() =>
//                           handleSetDefaultAddress(address.id)
//                         }
//                         disabled={actionLoading}
//                       >
//                         {actionLoading ? (
//                           <LoaderCircle
//                             size={15}
//                             className="account-spinner"
//                           />
//                         ) : (
//                           <Check size={15} />
//                         )}

//                         Set as Default
//                       </button>
//                     )}

//                     <div className="account-address-edit-actions">
//                       <button
//                         type="button"
//                         onClick={() => handleEditAddress(address)}
//                         aria-label="Edit address"
//                         disabled={actionLoading}
//                       >
//                         <Pencil size={15} />
//                         Edit
//                       </button>

//                       <button
//                         type="button"
//                         className="account-delete-button"
//                         onClick={() =>
//                           handleDeleteAddress(address.id)
//                         }
//                         aria-label="Delete address"
//                         disabled={actionLoading}
//                       >
//                         {actionLoading ? (
//                           <LoaderCircle
//                             size={15}
//                             className="account-spinner"
//                           />
//                         ) : (
//                           <Trash2 size={15} />
//                         )}

//                         Delete
//                       </button>
//                     </div>
//                   </div>
//                 </article>
//               );
//             })}
//           </div>
//         )}
//       </section>
//     </>
//   );

//   /*
//    * MAIN PAGE
//    */

//   return (
//     <main className="account-page">
//       <div className="account-layout">
//         <aside className="account-sidebar">
//           <div className="account-sidebar-heading">
//             <span className="account-eyebrow">SAI SATVIK</span>
//             <h2>My Account</h2>
//           </div>

//           <div className="account-sidebar-user">
//             <div className="account-sidebar-avatar">
//               {initials}
//             </div>

//             <div className="account-sidebar-user-details">
//               <strong>{fullName || "My Account"}</strong>
//               <span>{profileForm.email}</span>
//             </div>
//           </div>

//           <div className="account-sidebar-divider" />

//           <nav
//             className="account-navigation"
//             aria-label="Account navigation"
//           >
//             <span className="account-navigation-label">
//               ACCOUNT
//             </span>

//             {navigationItems.map((item) => {
//               const Icon = item.icon;
//               const active = activeSection === item.id;

//               return (
//                 <button
//                   key={item.id}
//                   type="button"
//                   className={
//                     active
//                       ? "account-navigation-item active"
//                       : "account-navigation-item"
//                   }
//                   onClick={() => {
//                     setActiveSection(item.id);
//                     setProfileMessage("");
//                     setProfileErrorMessage("");
//                     setAddressMessage("");
//                     setAddressError("");
//                   }}
//                   aria-current={active ? "page" : undefined}
//                 >
//                   <span className="account-navigation-icon">
//                     <Icon size={19} strokeWidth={1.8} />
//                   </span>

//                   <span className="account-navigation-text">
//                     <strong>{item.label}</strong>
//                     <small>{item.description}</small>
//                   </span>

//                   <ChevronRight
//                     size={17}
//                     className="account-navigation-arrow"
//                   />
//                 </button>
//               );
//             })}

//             <Link
//               href="/orders"
//               className="account-navigation-item"
//             >
//               <span className="account-navigation-icon">
//                 <Package size={19} strokeWidth={1.8} />
//               </span>

//               <span className="account-navigation-text">
//                 <strong>My Orders</strong>
//                 <small>Track your purchases</small>
//               </span>

//               <ChevronRight
//                 size={17}
//                 className="account-navigation-arrow"
//               />
//             </Link>
//           </nav>

//           <div className="account-sidebar-bottom">
//             <Link
//               href="/home"
//               className="account-back-link"
//             >
//               <ArrowLeft size={16} />
//               Back to Shopping
//             </Link>

//             <button
//               type="button"
//               className="account-logout-button"
//               onClick={handleLogout}
//             >
//               <LogOut size={18} />
//               Sign Out
//             </button>
//           </div>
//         </aside>

//         <div className="account-main">
//           {activeSection === "profile" && renderProfile()}
//           {activeSection === "edit" && renderEditProfile()}
//           {activeSection === "addresses" && renderAddresses()}
//         </div>
//       </div>
//     </main>
//   );
// }


"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import {
  UserRound,
  UserRoundPen,
  MapPin,
  Package,
  LogOut,
  ChevronRight,
  Plus,
  Pencil,
  Trash2,
  Star,
  House,
  BriefcaseBusiness,
  MapPinned,
  Check,
  X,
  Save,
  Mail,
  Phone,
  LoaderCircle,
  ShieldCheck,
  ArrowLeft,
} from "lucide-react";

import useAuth from "@/hooks/useAuth";
import useProfile from "@/hooks/useProfile";

import {
  get,
  post,
  put,
  patch,
  remove,
} from "@/lib/api";

import "./profile.css";

/* =========================================================
   ACCOUNT NAVIGATION
========================================================= */

const navigationItems = [
  {
    id: "profile",
    label: "My Profile",
    description: "View account details",
    icon: UserRound,
  },
  {
    id: "edit",
    label: "Edit Profile",
    description: "Change your details",
    icon: UserRoundPen,
  },
  {
    id: "addresses",
    label: "Saved Addresses",
    description: "Delivery locations",
    icon: MapPin,
  },
];

/* =========================================================
   REUSABLE COMPONENTS
========================================================= */

function SectionHeading({ title, description, action }) {
  return (
    <div className="account-section-heading">
      <div>
        <h2>{title}</h2>

        {description && <p>{description}</p>}
      </div>

      {action && (
        <div className="account-heading-action">
          {action}
        </div>
      )}
    </div>
  );
}

function FormField({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
  disabled = false,
  required = false,
  hint,
}) {
  return (
    <div className="account-field">
      <label>
        {label}
        {required && <span className="required-mark"> *</span>}
      </label>

      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder || `Enter ${label.toLowerCase()}`}
        disabled={disabled}
        required={required}
      />

      {hint && <small>{hint}</small>}
    </div>
  );
}

function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="account-empty-state">
      <div className="account-empty-icon">
        <Icon size={27} strokeWidth={1.6} />
      </div>

      <h3>{title}</h3>

      <p>{description}</p>

      {action && action}
    </div>
  );
}

function ProfilePageHeader({ title, subtitle }) {
  return (
    <div className="account-page-heading">
      <h1>{title}</h1>

      {subtitle && <p>{subtitle}</p>}
    </div>
  );
}

/* =========================================================
   MAIN PROFILE PAGE
========================================================= */

export default function ProfilePage() {
  const router = useRouter();

  const {
    user,
    logout,
    isAuthenticated,
    loading: authLoading,
  } = useAuth();

  const {
    profile,
    loading: profileLoading,
    error: profileError,
    fetchProfile,
    updateProfile: saveProfile,
  } = useProfile();

  /* =======================================================
     STATE
  ======================================================= */

  const [activeSection, setActiveSection] = useState("profile");

  const [profileReady, setProfileReady] = useState(false);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMessage, setProfileMessage] = useState("");
  const [profileErrorMessage, setProfileErrorMessage] = useState("");

  const [profileForm, setProfileForm] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    email: "",
  });

  const [addresses, setAddresses] = useState([]);
  const [addressLoading, setAddressLoading] = useState(false);
  const [addressSaving, setAddressSaving] = useState(false);
  const [addressActionId, setAddressActionId] = useState(null);
  const [addressError, setAddressError] = useState("");
  const [addressMessage, setAddressMessage] = useState("");

  const [showAddressForm, setShowAddressForm] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState(null);

  const [addressForm, setAddressForm] = useState({
    type: "home",
    name: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    isDefault: false,
  });

  /* =======================================================
     AUTHENTICATION
  ======================================================= */

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.replace(
        `/login?redirect=${encodeURIComponent("/profile")}`
      );
    }
  }, [authLoading, isAuthenticated, router]);

  /* =======================================================
     LOAD PROFILE
  ======================================================= */

  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }

    let mounted = true;

    const loadProfile = async () => {
      setProfileReady(false);

      try {
        await fetchProfile();
      } catch (error) {
        console.error("Profile loading error:", error);

        if (mounted) {
          setProfileErrorMessage(
            error?.message || "Unable to load your profile."
          );
        }
      } finally {
        if (mounted) {
          setProfileReady(true);
        }
      }
    };

    loadProfile();

    return () => {
      mounted = false;
    };
  }, [isAuthenticated, fetchProfile]);

  /* =======================================================
     POPULATE PROFILE FORM
  ======================================================= */

  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }

    const metadata = user?.user_metadata || {};

    const firstName =
      profile?.firstName ??
      metadata.first_name ??
      "";

    const lastName =
      profile?.lastName ??
      metadata.last_name ??
      "";

    const phone =
      profile?.mobile ??
      metadata.mobile ??
      "";

    setProfileForm({
      firstName,
      lastName,
      phone,
      email: user?.email || profile?.email || "",
    });
  }, [profile, user, isAuthenticated]);

  /* =======================================================
     LOAD ADDRESSES
  ======================================================= */

  const loadAddresses = useCallback(async () => {
    setAddressLoading(true);
    setAddressError("");

    try {
      const response = await get("/addresses");

      const addressList =
        response?.addresses ||
        response?.data?.addresses ||
        [];

      setAddresses(
        Array.isArray(addressList) ? addressList : []
      );
    } catch (error) {
      console.error("Load addresses error:", error);

      setAddressError(
        error?.message || "Unable to load your saved addresses."
      );
    } finally {
      setAddressLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      loadAddresses();
    }
  }, [isAuthenticated, loadAddresses]);

  /* =======================================================
     PROFILE FORM
  ======================================================= */

  const updateProfileField = (field, value) => {
    setProfileForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setProfileMessage("");
    setProfileErrorMessage("");
  };

  const fullName = [
    profileForm.firstName,
    profileForm.lastName,
  ]
    .filter(Boolean)
    .join(" ")
    .trim();

  const initials =
    `${profileForm.firstName?.[0] || ""}${
      profileForm.lastName?.[0] || ""
    }`.toUpperCase() || "U";

  const handleSaveProfile = async (event) => {
    event.preventDefault();

    setProfileSaving(true);
    setProfileMessage("");
    setProfileErrorMessage("");

    const firstName = profileForm.firstName.trim();
    const lastName = profileForm.lastName.trim();
    const mobile = profileForm.phone.trim();

    if (!firstName) {
      setProfileErrorMessage("Please enter your first name.");
      setProfileSaving(false);
      return;
    }

    try {
      await saveProfile({
        firstName,
        lastName,
        mobile,
      });

      setProfileForm((previous) => ({
        ...previous,
        firstName,
        lastName,
        phone: mobile,
      }));

      setProfileMessage("Profile updated successfully.");

      setActiveSection("profile");
    } catch (error) {
      console.error("Save profile error:", error);

      setProfileErrorMessage(
        error?.message || "Unable to update your profile."
      );
    } finally {
      setProfileSaving(false);
    }
  };

  /* =======================================================
     ADDRESS FORM
  ======================================================= */

  const resetAddressForm = () => {
    setEditingAddressId(null);

    setAddressForm({
      type: "home",
      name: fullName,
      phone: profileForm.phone,
      address: "",
      city: "",
      state: "",
      pincode: "",
      isDefault: addresses.length === 0,
    });

    setAddressError("");
    setAddressMessage("");
    setShowAddressForm(false);
  };

  const openAddressForm = () => {
    setEditingAddressId(null);

    setAddressForm({
      type: "home",
      name: fullName,
      phone: profileForm.phone,
      address: "",
      city: "",
      state: "",
      pincode: "",
      isDefault: addresses.length === 0,
    });

    setAddressError("");
    setAddressMessage("");
    setShowAddressForm(true);
  };

  const handleAddressChange = (field, value) => {
    setAddressForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleEditAddress = (address) => {
    setEditingAddressId(address.id);

    setAddressForm({
      type: address.type || "home",
      name: address.name || "",
      phone: address.phone || "",
      address: address.address || "",
      city: address.city || "",
      state: address.state || "",
      pincode: address.pincode || "",
      isDefault: Boolean(address.is_default),
    });

    setAddressError("");
    setAddressMessage("");
    setShowAddressForm(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleSaveAddress = async (event) => {
    event.preventDefault();

    setAddressError("");
    setAddressMessage("");

    const payload = {
      type: addressForm.type,
      name: addressForm.name.trim(),
      phone: addressForm.phone.trim(),
      address: addressForm.address.trim(),
      city: addressForm.city.trim(),
      state: addressForm.state.trim(),
      pincode: addressForm.pincode.trim(),
      isDefault: addressForm.isDefault,
    };

    if (
      !payload.name ||
      !payload.phone ||
      !payload.address ||
      !payload.city ||
      !payload.state ||
      !payload.pincode
    ) {
      setAddressError("Please complete all required fields.");
      return;
    }

    setAddressSaving(true);

    try {
      if (editingAddressId !== null) {
        await put(
          `/addresses/${editingAddressId}`,
          payload
        );
      } else {
        await post("/addresses", payload);
      }

      await loadAddresses();

      setEditingAddressId(null);
      setShowAddressForm(false);

      setAddressMessage(
        editingAddressId !== null
          ? "Address updated successfully."
          : "Address added successfully."
      );

      setAddressForm({
        type: "home",
        name: fullName,
        phone: profileForm.phone,
        address: "",
        city: "",
        state: "",
        pincode: "",
        isDefault: false,
      });
    } catch (error) {
      console.error("Save address error:", error);

      setAddressError(
        error?.message || "Unable to save this address."
      );
    } finally {
      setAddressSaving(false);
    }
  };

  /* =======================================================
     DELETE ADDRESS
  ======================================================= */

  const handleDeleteAddress = async (addressId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this address?"
    );

    if (!confirmed) {
      return;
    }

    setAddressActionId(addressId);
    setAddressError("");
    setAddressMessage("");

    try {
      await remove(`/addresses/${addressId}`);

      await loadAddresses();

      setAddressMessage("Address deleted successfully.");
    } catch (error) {
      console.error("Delete address error:", error);

      setAddressError(
        error?.message || "Unable to delete this address."
      );
    } finally {
      setAddressActionId(null);
    }
  };

  /* =======================================================
     SET DEFAULT ADDRESS
  ======================================================= */

  const handleSetDefaultAddress = async (addressId) => {
    setAddressActionId(addressId);
    setAddressError("");
    setAddressMessage("");

    try {
      await patch(`/addresses/${addressId}/default`);

      await loadAddresses();

      setAddressMessage("Default address updated successfully.");
    } catch (error) {
      console.error("Set default address error:", error);

      setAddressError(
        error?.message || "Unable to update the default address."
      );
    } finally {
      setAddressActionId(null);
    }
  };

  /* =======================================================
     LOGOUT
  ======================================================= */

  const handleLogout = async () => {
    try {
      await logout();
      router.replace("/home");
    } catch (error) {
      console.error("Logout error:", error);

      window.alert(
        error?.message || "Unable to log out. Please try again."
      );
    }
  };

  /* =======================================================
     LOADING STATE
  ======================================================= */

  if (
    authLoading ||
    (!isAuthenticated && !authLoading) ||
    !profileReady ||
    profileLoading
  ) {
    const message =
      !authLoading && !isAuthenticated
        ? "Redirecting to login"
        : "Loading your account";

    return (
      <main className="account-loading-page">
        <div className="account-loading-content">
          <LoaderCircle
            size={34}
            className="account-spinner"
          />

          <h2>{message}</h2>

          <p>Please wait while your account loads.</p>
        </div>
      </main>
    );
  }

  /* =======================================================
     PROFILE OVERVIEW
  ======================================================= */

  const renderProfile = () => (
    <>
      <ProfilePageHeader
        title="My Profile"
        subtitle="View and manage your account."
      />

      {profileMessage && (
        <div className="account-alert account-alert-success">
          <Check size={17} />
          {profileMessage}
        </div>
      )}

      {profileErrorMessage && (
        <div className="account-alert account-alert-error">
          {profileErrorMessage}
        </div>
      )}

      {profileError && (
        <div className="account-alert account-alert-error">
          We could not refresh your profile. Please try again.
        </div>
      )}

      <section className="account-profile-banner">
        <div className="account-profile-avatar">
          {initials}
        </div>

        <div className="account-profile-banner-details">
          <span className="account-profile-label">
            CUSTOMER ACCOUNT
          </span>

          <h2>{fullName || "Your Profile"}</h2>

          <p>{profileForm.email || "Email not available"}</p>
        </div>

        <button
          type="button"
          className="account-primary-button"
          onClick={() => {
            setProfileMessage("");
            setProfileErrorMessage("");
            setActiveSection("edit");
          }}
        >
          <Pencil size={16} />
          Edit Profile
        </button>
      </section>

      <section className="account-panel">
        <SectionHeading title="Contact Details" />

        <div className="account-information-grid">
          <div className="account-information-item">
            <span>
              <UserRound size={16} />
              Full Name
            </span>

            <strong>{fullName || "Not provided"}</strong>
          </div>

          <div className="account-information-item">
            <span>
              <Mail size={16} />
              Email Address
            </span>

            <strong>{profileForm.email || "Not available"}</strong>
          </div>

          <div className="account-information-item">
            <span>
              <Phone size={16} />
              Mobile Number
            </span>

            <strong>{profileForm.phone || "Not provided"}</strong>
          </div>
        </div>
      </section>

      <section className="account-panel">
        <SectionHeading title="Quick Links" />

        <div className="account-action-grid">
          <button
            type="button"
            className="account-action-card"
            onClick={() => setActiveSection("addresses")}
          >
            <span className="account-action-icon">
              <MapPin size={21} />
            </span>

            <span className="account-action-content">
              <strong>Saved Addresses</strong>

              <small>
                {addresses.length} saved{" "}
                {addresses.length === 1 ? "address" : "addresses"}
              </small>
            </span>

            <ChevronRight size={19} />
          </button>

          <Link
            href="/orders"
            className="account-action-card"
          >
            <span className="account-action-icon">
              <Package size={21} />
            </span>

            <span className="account-action-content">
              <strong>My Orders</strong>
              <small>View order history</small>
            </span>

            <ChevronRight size={19} />
          </Link>
        </div>
      </section>

      <section className="account-security-note">
        <ShieldCheck size={21} />

        <div>
          <strong>Account Security</strong>

          <p>
            Your details are linked to your signed-in account.
          </p>
        </div>
      </section>
    </>
  );

  /* =======================================================
     EDIT PROFILE
  ======================================================= */

  const renderEditProfile = () => (
    <>
      <ProfilePageHeader
        title="Edit Profile"
        subtitle="Change your name or mobile number."
      />

      <section className="account-panel">
        <SectionHeading title="Your Details" />

        {profileErrorMessage && (
          <div className="account-alert account-alert-error">
            {profileErrorMessage}
          </div>
        )}

        {profileMessage && (
          <div className="account-alert account-alert-success">
            <Check size={17} />
            {profileMessage}
          </div>
        )}

        <form
          className="account-form"
          onSubmit={handleSaveProfile}
        >
          <div className="account-form-grid">
            <FormField
              label="First Name"
              value={profileForm.firstName}
              onChange={(event) =>
                updateProfileField("firstName", event.target.value)
              }
              required
            />

            <FormField
              label="Last Name"
              value={profileForm.lastName}
              onChange={(event) =>
                updateProfileField("lastName", event.target.value)
              }
            />

            <FormField
              label="Mobile Number"
              value={profileForm.phone}
              onChange={(event) =>
                updateProfileField("phone", event.target.value)
              }
              type="tel"
            />

            <FormField
              label="Email Address"
              value={profileForm.email}
              disabled
              hint="Managed through your sign-in account."
            />
          </div>

          <div className="account-form-actions">
            <button
              type="submit"
              className="account-primary-button"
              disabled={profileSaving}
            >
              {profileSaving ? (
                <LoaderCircle
                  size={17}
                  className="account-spinner"
                />
              ) : (
                <Save size={17} />
              )}

              {profileSaving ? "Saving..." : "Save Changes"}
            </button>

            <button
              type="button"
              className="account-secondary-button"
              onClick={() => {
                setProfileMessage("");
                setProfileErrorMessage("");
                setActiveSection("profile");
              }}
              disabled={profileSaving}
            >
              Cancel
            </button>
          </div>
        </form>
      </section>
    </>
  );

  /* =======================================================
     ADDRESS FORM
  ======================================================= */

  const renderAddressForm = () => (
    <form
      className="account-address-form"
      onSubmit={handleSaveAddress}
    >
      <div className="account-address-form-heading">
        <div>
          <h3>
            {editingAddressId !== null
              ? "Edit Address"
              : "Add New Address"}
          </h3>

          <p>Enter the recipient and location details.</p>
        </div>

        <button
          type="button"
          className="account-icon-button"
          onClick={resetAddressForm}
          disabled={addressSaving}
          aria-label="Close address form"
        >
          <X size={19} />
        </button>
      </div>

      <div className="account-address-type">
        <label>Address Type</label>

        <div className="account-address-type-options">
          {[
            { value: "home", label: "Home", icon: House },
            {
              value: "work",
              label: "Work",
              icon: BriefcaseBusiness,
            },
            {
              value: "other",
              label: "Other",
              icon: MapPinned,
            },
          ].map((item) => {
            const Icon = item.icon;
            const selected = addressForm.type === item.value;

            return (
              <button
                key={item.value}
                type="button"
                className={
                  selected
                    ? "account-address-type-option selected"
                    : "account-address-type-option"
                }
                onClick={() =>
                  handleAddressChange("type", item.value)
                }
              >
                <Icon size={17} />
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="account-form-grid">
        <FormField
          label="Full Name"
          value={addressForm.name}
          onChange={(event) =>
            handleAddressChange("name", event.target.value)
          }
          required
        />

        <FormField
          label="Phone Number"
          type="tel"
          value={addressForm.phone}
          onChange={(event) =>
            handleAddressChange("phone", event.target.value)
          }
          required
        />

        <FormField
          label="House / Flat / Building / Street"
          value={addressForm.address}
          onChange={(event) =>
            handleAddressChange("address", event.target.value)
          }
          required
        />

        <FormField
          label="City"
          value={addressForm.city}
          onChange={(event) =>
            handleAddressChange("city", event.target.value)
          }
          required
        />

        <FormField
          label="State"
          value={addressForm.state}
          onChange={(event) =>
            handleAddressChange("state", event.target.value)
          }
          required
        />

        <FormField
          label="PIN Code"
          value={addressForm.pincode}
          onChange={(event) =>
            handleAddressChange("pincode", event.target.value)
          }
          required
        />
      </div>

      <label className="account-default-checkbox">
        <input
          type="checkbox"
          checked={addressForm.isDefault}
          onChange={(event) =>
            handleAddressChange("isDefault", event.target.checked)
          }
        />

        <span>Set as default delivery address</span>
      </label>

      <div className="account-form-actions">
        <button
          type="submit"
          className="account-primary-button"
          disabled={addressSaving}
        >
          {addressSaving ? (
            <LoaderCircle
              size={17}
              className="account-spinner"
            />
          ) : (
            <Save size={17} />
          )}

          {addressSaving
            ? "Saving..."
            : editingAddressId !== null
            ? "Update Address"
            : "Save Address"}
        </button>

        <button
          type="button"
          className="account-secondary-button"
          onClick={resetAddressForm}
          disabled={addressSaving}
        >
          Cancel
        </button>
      </div>
    </form>
  );

  /* =======================================================
     SAVED ADDRESSES
  ======================================================= */

  const renderAddresses = () => (
    <>
      <ProfilePageHeader
        title="Saved Addresses"
        subtitle="Choose where your orders are delivered."
      />

      {addressError && (
        <div className="account-alert account-alert-error">
          {addressError}
        </div>
      )}

      {addressMessage && (
        <div className="account-alert account-alert-success">
          <Check size={17} />
          {addressMessage}
        </div>
      )}

      {showAddressForm && renderAddressForm()}

      <section className="account-panel">
        <SectionHeading
          title="Delivery Locations"
          action={
            !showAddressForm ? (
              <button
                type="button"
                className="account-primary-button"
                onClick={openAddressForm}
              >
                <Plus size={17} />
                Add Address
              </button>
            ) : null
          }
        />

        {addressLoading ? (
          <div className="account-inline-loading">
            <LoaderCircle
              size={23}
              className="account-spinner"
            />

            Loading addresses...
          </div>
        ) : addresses.length === 0 ? (
          <EmptyState
            icon={MapPin}
            title="No saved addresses"
            description="Add a location for faster checkout."
            action={
              !showAddressForm ? (
                <button
                  type="button"
                  className="account-primary-button"
                  onClick={openAddressForm}
                >
                  <Plus size={17} />
                  Add Your First Address
                </button>
              ) : null
            }
          />
        ) : (
          <div className="account-address-grid">
            {addresses.map((address) => {
              const AddressIcon =
                address.type === "work"
                  ? BriefcaseBusiness
                  : address.type === "other"
                  ? MapPinned
                  : House;

              const isDefault = Boolean(address.is_default);

              const actionLoading =
                addressActionId === address.id;

              return (
                <article
                  className="account-address-card"
                  key={address.id}
                >
                  <div className="account-address-card-top">
                    <div className="account-address-card-type">
                      <span className="account-address-card-icon">
                        <AddressIcon size={18} />
                      </span>

                      <strong>
                        {address.type || "Home"}
                      </strong>
                    </div>

                    {isDefault && (
                      <span className="account-default-badge">
                        <Star size={13} fill="currentColor" />
                        Default
                      </span>
                    )}
                  </div>

                  <div className="account-address-card-details">
                    <h3>{address.name}</h3>

                    <p>
                      {address.address}
                      {address.city ? `, ${address.city}` : ""}
                      {address.state ? `, ${address.state}` : ""}
                      {address.pincode
                        ? ` - ${address.pincode}`
                        : ""}
                    </p>

                    <span>
                      <Phone size={14} />
                      {address.phone}
                    </span>
                  </div>

                  <div className="account-address-card-actions">
                    {!isDefault && (
                      <button
                        type="button"
                        className="account-set-default-button"
                        onClick={() =>
                          handleSetDefaultAddress(address.id)
                        }
                        disabled={actionLoading}
                      >
                        {actionLoading ? (
                          <LoaderCircle
                            size={15}
                            className="account-spinner"
                          />
                        ) : (
                          <Check size={15} />
                        )}

                        Set as Default
                      </button>
                    )}

                    <div className="account-address-edit-actions">
                      <button
                        type="button"
                        onClick={() =>
                          handleEditAddress(address)
                        }
                        aria-label="Edit address"
                        disabled={actionLoading}
                      >
                        <Pencil size={15} />
                        Edit
                      </button>

                      <button
                        type="button"
                        className="account-delete-button"
                        onClick={() =>
                          handleDeleteAddress(address.id)
                        }
                        aria-label="Delete address"
                        disabled={actionLoading}
                      >
                        {actionLoading ? (
                          <LoaderCircle
                            size={15}
                            className="account-spinner"
                          />
                        ) : (
                          <Trash2 size={15} />
                        )}

                        Delete
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </>
  );

  /* =======================================================
     MAIN PAGE LAYOUT
  ======================================================= */

  return (
    <main className="account-page">
      <div className="account-layout">

        {/* SIDEBAR */}

        <aside className="account-sidebar">
          <div className="account-sidebar-heading">
            <h2>My Account</h2>
          </div>

          <div className="account-sidebar-user">
            <div className="account-sidebar-avatar">
              {initials}
            </div>

            <div className="account-sidebar-user-details">
              <strong>{fullName || "My Account"}</strong>
              <span>{profileForm.email}</span>
            </div>
          </div>

          <div className="account-sidebar-divider" />

          <nav
            className="account-navigation"
            aria-label="Account navigation"
          >
            <span className="account-navigation-label">
              ACCOUNT
            </span>

            {navigationItems.map((item) => {
              const Icon = item.icon;
              const active = activeSection === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  className={
                    active
                      ? "account-navigation-item active"
                      : "account-navigation-item"
                  }
                  onClick={() => {
                    setActiveSection(item.id);
                    setProfileMessage("");
                    setProfileErrorMessage("");
                    setAddressMessage("");
                    setAddressError("");
                  }}
                  aria-current={active ? "page" : undefined}
                >
                  <span className="account-navigation-icon">
                    <Icon size={19} strokeWidth={1.8} />
                  </span>

                  <span className="account-navigation-text">
                    <strong>{item.label}</strong>
                    <small>{item.description}</small>
                  </span>

                  <ChevronRight
                    size={17}
                    className="account-navigation-arrow"
                  />
                </button>
              );
            })}

            <Link
              href="/orders"
              className="account-navigation-item"
            >
              <span className="account-navigation-icon">
                <Package size={19} strokeWidth={1.8} />
              </span>

              <span className="account-navigation-text">
                <strong>My Orders</strong>
                <small>Track your purchases</small>
              </span>

              <ChevronRight
                size={17}
                className="account-navigation-arrow"
              />
            </Link>
          </nav>

          {/* SIDEBAR FOOTER */}

          <div className="account-sidebar-bottom">
            <Link
              href="/home"
              className="account-back-link"
            >
              <ArrowLeft size={16} />
              Back to Shopping
            </Link>

            <button
              type="button"
              className="account-logout-button"
              onClick={handleLogout}
            >
              <LogOut size={18} />
              Sign Out
            </button>
          </div>
        </aside>

        {/* MAIN CONTENT */}

        <div className="account-main">
          {activeSection === "profile" && renderProfile()}

          {activeSection === "edit" && renderEditProfile()}

          {activeSection === "addresses" && renderAddresses()}
        </div>
      </div>
    </main>
  );
}
