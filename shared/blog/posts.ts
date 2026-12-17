// ブログ記事レジストリ。新しい記事は articles/ に1ファイル追加し、ここに import して ALL に並べる。
import type { BlogPost } from "./types";
import { post as senjaAlt } from "./articles/senja-testimonial-to-alternative";
import { post as embedGuide } from "./articles/embed-customer-reviews-on-website";
import { post as embedPlatforms } from "./articles/embed-reviews-studio-peraichi-wordpress";
import { post as displayGoogleReviews } from "./articles/display-google-reviews-on-website";
import { post as freeToolsComparison } from "./articles/free-testimonial-tools-comparison-2026";
import { post as collectAnonymousReviews } from "./articles/collect-anonymous-reviews";
import { post as collectTestimonialsGuide } from "./articles/how-to-collect-customer-testimonials-guide";
import { post as testimonialTemplates } from "./articles/customer-testimonial-templates-questions";
import { post as videoReviewsUgc } from "./articles/collect-video-reviews-ugc";
import { post as createCaseStudies } from "./articles/how-to-create-case-studies";
import { post as reviewStructuredData } from "./articles/review-structured-data-seo";
import { post as stealthMarketingReviews } from "./articles/stealth-marketing-regulation-reviews";
import { post as salonHairReviews } from "./articles/salon-hair-reviews";
import { post as restaurantGoogleReviews } from "./articles/restaurant-google-reviews";
import { post as clinicSeitaiReviews } from "./articles/clinic-seitai-reviews";
import { post as ecommerceReviews } from "./articles/ecommerce-reviews";
import { post as professionalServicesTestimonials } from "./articles/professional-services-testimonials";

// 登録済みの全記事（公開・非公開を含む生リスト）
const REGISTERED: BlogPost[] = [senjaAlt, embedGuide, embedPlatforms, displayGoogleReviews, freeToolsComparison, collectAnonymousReviews, collectTestimonialsGuide, testimonialTemplates, videoReviewsUgc, createCaseStudies, reviewStructuredData, stealthMarketingReviews, salonHairReviews, restaurantGoogleReviews, clinicSeitaiReviews, ecommerceReviews, professionalServicesTestimonials];

function isLive(p: BlogPost): boolean {
  if (p.published === false) return false;
  // 未来日は未公開扱い（JSTの当日まで）
  const today = new Date().toISOString().slice(0, 10);
  return p.date <= today;
}

// 公開中の記事を新しい順で返す
export function publishedPosts(): BlogPost[] {
  return REGISTERED.filter(isLive).sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

// slug から公開中の記事を取得（無ければ null）
export function findPost(slug: string): BlogPost | null {
  const p = REGISTERED.find((x) => x.slug === slug);
  return p && isLive(p) ? p : null;
}
