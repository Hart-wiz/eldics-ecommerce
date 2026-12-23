"use client";

import { OrderParams } from "@/shared.types";
import Image from "next/image";
import { useState } from "react";
import StarRating from "./StarRating";
import {
  reviewImagesSchema,
  reviewSchema,
} from "@/utils/zodvalidations/review-validations";
import toast from "react-hot-toast";
import {
  uploadImagesToSupabase,
  createReview,
} from "@/utils/actions/reviews.actions";
import { useRouter } from "next/navigation";
import { Navbar } from "./Navbar";
import Footer from "./Footer";

const currency = process.env.NEXT_PUBLIC_CURRENCY || "₦";

const ReviewOrderPage = ({ orderData }: { orderData: OrderParams }) => {
  const [reviewImageFiles, setReviewImageFiles] = useState<
    (File | undefined)[]
  >([]);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewDescription, setReviewDescription] = useState("");
  const [productRating, setProductRating] = useState(5);
  const [deliveryRating, setDeliveryRating] = useState(5);
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();
  const [formErrors, setFormErrors] = useState<Array<Record<string, string>>>(
    [],
  );
  const [imagesError, setImagesError] = useState<string[]>([]);

  const colorDisabled =
    submitting ||
    !reviewTitle ||
    !reviewDescription ||
    reviewImageFiles.length <= 0;

  const handleSubmitReview = async () => {
    let localError = false;
    const reviewFormValidation = reviewSchema.safeParse({
      reviewTitle,
      reviewDescription,
    });

    const reviewImagesValidation = reviewImagesSchema.safeParse({
      reviewImages: reviewImageFiles,
    });

    const reviewResult = reviewFormValidation.error?.issues.map((each) => ({
      [each.path[0]]: each.message,
    }));

    if (reviewResult) {
      localError = true;
      setFormErrors(reviewResult);
    }

    if (reviewImagesValidation.error?.issues) {
      localError = true;
      setImagesError(
        reviewImagesValidation.error.issues.map((each) => each.message),
      );
    }

    if (localError) {
      toast.error("Please fix the errors");
      return;
    }

    try {
      setSubmitting(true);
      const imageReviewsFormData = new FormData();
      reviewImageFiles.forEach((file) => {
        if (file) {
          imageReviewsFormData.append("reviewImages", file);
        }
      });
      const imageUrlsInSupabase = await uploadImagesToSupabase(
        imageReviewsFormData,
      );

      if (!imageUrlsInSupabase.success) {
        toast.error("Failed to upload review images. Please try again.");
        return;
      }

      const { reviewData, error } = await createReview({
        orderToReview: orderData,
        reviewData: {
          reviewTitle,
          reviewDescription,
          productRating,
          deliveryRating,
          reviewImageUrls: imageUrlsInSupabase.imageUrls || [],
        },
      });
      if (reviewData) {
        toast.success("Review submitted successfully!");
        router.push("/orders");
        router.refresh();
      } else {
        toast.error(error || "Failed to submit review. Please try again.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Navbar />
      <div className="px-6 md:px-16 lg:px-32 pt-14 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-16">
          <div className="lg:px-8">
            <div className="rounded-lg overflow-hidden bg-gray-500/10 mb-4">
              {orderData.image_url && (
                <Image
                  src={orderData.image_url}
                  alt={orderData.product_name}
                  className="w-full h-auto object-cover mix-blend-multiply"
                  width={1280}
                  height={720}
                />
              )}
            </div>
          </div>

          <div className="flex flex-col">
            <h1 className="text-3xl font-medium text-gray-800/90 mb-4">
              {orderData.product_name}
            </h1>
            <p className="text-2xl font-medium mt-2">
              {currency}
              {Number(orderData.amount_paid).toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </p>
            <hr className="bg-gray-600 my-6" />
            <div className="overflow-x-auto">
              <table className="table-auto border-collapse w-full max-w-72 text-sm">
                <tbody>
                  <tr>
                    <td className="text-gray-600 font-medium py-1">Region</td>
                    <td className="text-gray-800/70 py-1">{orderData.region}</td>
                  </tr>
                  <tr>
                    <td className="text-gray-600 font-medium py-1">State</td>
                    <td className="text-gray-800/70 py-1">{orderData.state}</td>
                  </tr>
                  <tr>
                    <td className="text-gray-600 font-medium py-1">City</td>
                    <td className="text-gray-800/70 py-1">{orderData.city}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center py-12 px-4">
        <div className="w-full max-w-lg space-y-5">
          <div>
            <label
              htmlFor="imageFiles"
              className="flex flex-col items-center w-full p-5 mx-auto mt-2 text-center bg-[#043033] border-2 border-gray-300 border-dashed cursor-pointer rounded-xl"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="1.5"
                stroke="currentColor"
                className="w-8 h-8 text-gray-300"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 16.5V9.75m0 0l3 3m-3-3l-3 3M6.75 19.5a4.5 4.5 0 01-1.41-8.775 5.25 5.25 0 0110.233-2.33 3 3 0 013.758 3.848A3.752 3.752 0 0118 19.5H6.75z"
                />
              </svg>

              <h2 className="mt-1 font-medium tracking-wide text-white">
                Upload Review Images
              </h2>

              <p className="mt-2 text-xs tracking-wide text-gray-300">
                Upload PNG, JPG, JPEG, or GIF (max 4MB each).
              </p>

              <input
                onChange={(e) => {
                  setImagesError([]);
                  setReviewImageFiles(
                    e.target.files ? Array.from(e.target.files) : [],
                  );
                }}
                id="imageFiles"
                type="file"
                className="hidden"
                multiple
                accept="image/png,image/jpeg,image/jpg,image/gif"
              />
            </label>

            <div className="flex flex-row flex-wrap mt-2">
              {reviewImageFiles.map((eachFile, index) =>
                eachFile ? (
                  <Image
                    key={index}
                    className="max-w-32 rounded m-1 object-cover"
                    src={URL.createObjectURL(eachFile)}
                    alt="Review preview"
                    width={100}
                    height={100}
                  />
                ) : null,
              )}
            </div>

            {imagesError.map((each, index) => (
              <p key={index} className="block text-sm text-red-500 mt-1">
                {each}
              </p>
            ))}
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-base font-medium" htmlFor="review-title">
              Review Title
            </label>
            <input
              id="review-title"
              type="text"
              placeholder="Summarize your experience"
              className="outline-none md:py-2.5 py-2 px-3 rounded border border-gray-500/40"
              onChange={(e) => {
                setFormErrors([]);
                setReviewTitle(e.target.value);
              }}
              value={reviewTitle}
              required
            />

            {formErrors.map((each, index) =>
              each.reviewTitle ? (
                <p key={index} className="block text-sm text-red-500">
                  {each.reviewTitle}
                </p>
              ) : null,
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label
              className="text-base font-medium"
              htmlFor="review-description"
            >
              Review Description
            </label>
            <textarea
              id="review-description"
              rows={4}
              className="outline-none md:py-2.5 py-2 px-3 rounded border border-gray-500/40 resize-none"
              placeholder="Tell others what you liked or disliked"
              onChange={(e) => {
                setFormErrors([]);
                setReviewDescription(e.target.value);
              }}
              value={reviewDescription}
              required
            />
            {formErrors.map((each, index) =>
              each.reviewDescription ? (
                <p key={index} className="block text-sm text-red-500">
                  {each.reviewDescription}
                </p>
              ) : null,
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-base font-medium">Product Rating</label>
            <StarRating rating={productRating} setRating={setProductRating} />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-base font-medium">Delivery Rating</label>
            <StarRating rating={deliveryRating} setRating={setDeliveryRating} />
          </div>

          <button
            disabled={submitting}
            onClick={handleSubmitReview}
            type="button"
            className={`px-8 py-2.5 text-white font-medium rounded transition ${
              colorDisabled
                ? "bg-gray-500"
                : "bg-[#043033] hover:bg-black"
            } disabled:opacity-60`}
          >
            {submitting ? "Submitting Review..." : "Submit Review"}
          </button>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default ReviewOrderPage;
