import type { Locale } from "./i18n";
const vi = {
  details: "Chi tiết game", play: "Chơi trên trình duyệt", stop: "Dừng game", fullscreen: "Toàn màn hình",
  playHelp: "Bấm chơi để mở game. Bạn có thể dừng bất cứ lúc nào. Tiến trình chưa được lưu giữa các lần chơi.",
  playError: "Chưa mở được game hoặc phiên bản đã bị thu hồi. Hãy tải lại trang để kiểm tra.",
  saved: "Đã lưu trong thư viện", save: "Thêm vào thư viện", remove: "Bỏ khỏi thư viện", unavailable: "Game hiện không khả dụng",
  following: "Đang theo dõi", follow: "Theo dõi nhà phát triển", unfollow: "Bỏ theo dõi", developers: "Nhà phát triển",
  reviews: "Đánh giá", comments: "Bình luận", noReviews: "Chưa có đánh giá. Hãy chia sẻ trải nghiệm đầu tiên.",
  noComments: "Chưa có bình luận.", reviewBody: "Trải nghiệm của bạn", commentBody: "Viết bình luận", rating: "Điểm đánh giá",
  submit: "Gửi", update: "Lưu đánh giá", delete: "Xóa nội dung của tôi", report: "Báo cáo", reportReason: "Lý do báo cáo",
  reportSent: "Đã gửi báo cáo cho người kiểm duyệt.", cancel: "Hủy", verified: "Xác minh email trong Tài khoản để tham gia cộng đồng.",
  login: "Đăng nhập để lưu game và tham gia cộng đồng", selfReview: "Bạn không thể đánh giá game của mình.",
  error: "Không thực hiện được thao tác. Hãy thử lại.", slow: "Bạn thao tác quá nhanh. Vui lòng chờ một phút.", hidden: "Nội dung đã bị ẩn và không thể sửa để đăng lại.",
  emptyLibrary: "Thư viện của bạn chưa có game", libraryHelp: "Khám phá game và thêm những trò bạn muốn quay lại chơi.",
  noFollowing: "Bạn chưa theo dõi nhà phát triển nào.", back: "Về cửa hàng", reports: "Báo cáo cộng đồng", noReports: "Không có báo cáo đang chờ.",
  hide: "Ẩn nội dung", dismiss: "Giữ nội dung và đóng báo cáo", htmlHelp: "HTML5: Tự mở file HTML duy nhất trong ZIP, tên file do bạn chọn. Nếu có index.html ở gốc, ưu tiên file đó. Tối đa 256 MiB sau giải nén. Hỗ trợ thư viện, CSS, font từ CDN HTTPS và API ngoài có CORS. Game chạy cách ly; chưa có lưu tiến trình trên GAVIX.",
  notFound: "Game không tồn tại hoặc chưa được phát hành.", retry: "Thử lại", loading: "Đang tải…", previous: "Trang trước", next: "Trang sau", library: "Thư viện", by: "Phát triển bởi", ratingCount: "đánh giá", download: "Tải game", noRating: "Chưa có điểm",
};
const en: typeof vi = {
  details: "Game details", play: "Play in browser", stop: "Stop game", fullscreen: "Fullscreen",
  playHelp: "Press play to open the game. Stop at any time. Progress is not saved between sessions.",
  playError: "The game could not open or this release was withdrawn. Reload the page to check.",
  saved: "Saved in library", save: "Add to library", remove: "Remove from library", unavailable: "Game currently unavailable",
  following: "Following", follow: "Follow developer", unfollow: "Unfollow", developers: "Developers",
  reviews: "Reviews", comments: "Comments", noReviews: "No reviews yet. Share the first experience.", noComments: "No comments yet.",
  reviewBody: "Your experience", commentBody: "Write a comment", rating: "Rating", submit: "Submit", update: "Save review", delete: "Delete my content", report: "Report", reportReason: "Reason for reporting",
  reportSent: "Report sent to moderators.", cancel: "Cancel", verified: "Verify your email in Account to join the community.", login: "Sign in to save games and join the community", selfReview: "You cannot review your own game.",
  error: "The action failed. Please try again.", slow: "Too many requests. Please wait a minute.", hidden: "This content was hidden and cannot be edited to republish.", emptyLibrary: "Your library is empty", libraryHelp: "Discover games and save the ones you want to return to.", noFollowing: "You are not following any developers yet.", back: "Back to store", reports: "Community reports", noReports: "No pending reports.", hide: "Hide content", dismiss: "Keep content and close report", htmlHelp: "HTML5: Opens the only HTML file in the ZIP, with any filename. A root index.html takes priority when present. Up to 256 MiB extracted. Supports HTTPS CDN libraries, styles, fonts and external APIs with CORS. Games run in isolation; GAVIX progress saving is not available yet.",
  notFound: "Game not found or not published.", retry: "Try again", loading: "Loading…", previous: "Previous", next: "Next", library: "Library", by: "Developed by", ratingCount: "reviews", download: "Download game", noRating: "Not yet rated",
};
export function communityWords(locale: Locale) { return locale === "vi" ? vi : en; }
