


import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { MoveRight } from "lucide-react";
import { useEnrolledStore } from "../stores/useEnrolledStore.js";
import { loadStripe } from "@stripe/stripe-js";
import axios from "../lib/axios.js";

const stripePromise = loadStripe("pk_test_51QGvcLG4ELYv8W20R79v31A2EFaJkIXsEHBZFVyzKzhbffcb5NUkOFDClCEba1BwOfsvUKAV7zafVaIh8FhEanbA00mJfmJwCb");

const OrderSummary = ({ totalAmount, onPaymentSuccess }) => {
  const { coupon, isCouponApplied, enrolledCourses } = useEnrolledStore();
  const discount = coupon && isCouponApplied ? (totalAmount * coupon.discountPercentage) / 100 : 0;
  const total = totalAmount - discount;

  const formattedTotal = total.toFixed(2);
  const formattedDiscount = discount.toFixed(2);

  const handlePayment = async () => {
    try {
      const stripe = await stripePromise;
      
      const res = await axios.post("/payments/create-checkout-session", {
        courses: enrolledCourses,
        couponCode: coupon ? coupon.code : null,
      });

      if (!res.data || !res.data.id) {
        throw new Error("Invalid response from server");
      }

      const result = await stripe.redirectToCheckout({
        sessionId: res.data.id,
      });

      if (result.error) {
        throw new Error(result.error.message);
      }
      onPaymentSuccess();
    } catch (error) {
      console.error("Payment error:", error);
      alert("Payment failed: " + error.message);
    }
  };

  return (
    <motion.div
      className="space-y-4 rounded-lg border border-gray-200 bg-white p-4 shadow-sm sm:p-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <p className="text-xl font-semibold text-emerald-400">Order summary</p>

      <div className="space-y-4">
        <div className="space-y-2">
          <dl className="flex items-center justify-between gap-4">
            <dt className="text-base font-normal text-gray-700">Original Price</dt>
            <dd className="text-base font-medium text-gray-800">Rs.{totalAmount.toFixed(2)}</dd>
          </dl>

          {discount > 0 && (
            <dl className="flex items-center justify-between gap-4">
              <dt className="text-base font-normal text-gray-700">Discount</dt>
              <dd className="text-base font-medium text-emerald-400">-Rs.{formattedDiscount}</dd>
            </dl>
          )}

          {coupon && isCouponApplied && (
            <dl className="flex items-center justify-between gap-4">
              <dt className="text-base font-normal text-gray-700">
                Coupon ({coupon.code})
              </dt>
              <dd className="text-base font-medium text-emerald-400">
                -{coupon.discountPercentage}%
              </dd>
            </dl>
          )}

          <dl className="flex items-center justify-between gap-4 border-t border-gray-300 pt-2">
            <dt className="text-base font-bold text-gray-800">Total</dt>
            <dd className="text-base font-bold text-emerald-400">Rs.{formattedTotal}</dd>
          </dl>
        </div>

        <motion.button
          className="flex w-full items-center justify-center rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-medium text-gray-800 hover:bg-emerald-700 focus:outline-none focus:ring-4 focus:ring-emerald-300"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handlePayment}
        >
          Proceed to Checkout
        </motion.button>

        <div className="flex items-center justify-center gap-2">
          <span className="text-sm font-normal text-gray-600">or</span>
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-emerald-400 underline hover:text-emerald-300 hover:no-underline"
          >
            Continue Hustling
            <MoveRight size={16} />
          </Link>
        </div>
      </div>
    </motion.div>
  );
};

export default OrderSummary;
