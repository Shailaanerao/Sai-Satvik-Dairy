
// import Carousel from "@/components/ui/Carousel/Carousel";
// import NavbarCategoryBar from "@/components/ui/Navbar/NavbarCategoryBar";
// import OurPromise from "@/components/ui/OurPromise/Ourpromise";
// import FeaturedProducts from "@/components/ui/Featured-products/FeaturedProducts";
// import BestSellers from "@/components/ui/Best-Sellers/BestSellers";
// import ExclusiveOffer from "@/components/ui/ExclusiveOffer/ExclusiveOffer";
// import NewArrivals from "@/components/ui/New-Arrivals/NewArrivals";

// export default function HomePage() {
//   return (
//     <>
//       {/* Original Category Bar */}
//       <NavbarCategoryBar />

//       {/* Main Hero Banner */}
//       <Carousel />

//       {/* Brand Promise */}
//       <OurPromise />

//       {/* Featured Products */}
//       <FeaturedProducts />

//       {/* Best Selling Products */}
//       <BestSellers />

//       {/* Latest Products */}
//       <NewArrivals />

//       {/* Special Offers */}
//       <ExclusiveOffer />
//     </>
//   );
// }


import Carousel from "@/components/ui/Carousel/Carousel";
import NavbarCategoryBar from "@/components/ui/Navbar/NavbarCategoryBar";
import OurPromise from "@/components/ui/OurPromise/Ourpromise";
import FeaturedProducts from "@/components/ui/Featured-products/FeaturedProducts";
import BestSellers from "@/components/ui/Best-Sellers/BestSellers";
import ExclusiveOffer from "@/components/ui/ExclusiveOffer/ExclusiveOffer";
import NewArrivals from "@/components/ui/New-Arrivals/NewArrivals";

export default function HomePage() {
  return (
    <>
      {/* Original Category Bar */}
      {/* <NavbarCategoryBar /> */}

      {/* Main Hero Banner */}
      <Carousel />

      {/* Latest Products */}
      <NewArrivals />

        {/* Best Selling Products */}
      <BestSellers />

      {/* Featured Products */}
      <FeaturedProducts />

      {/* Special Offers */}
      <ExclusiveOffer />

            {/* Brand Promise */}
      <OurPromise />
    </>
  );
}
