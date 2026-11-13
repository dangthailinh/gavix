import type { Locale } from "./i18n";
const vi = {
  login: "Đăng nhập bằng email",
  register: "Tạo tài khoản",
  forgot: "Quên mật khẩu",
  intro: "Dùng email và mật khẩu hoặc tài khoản đã liên kết.",
  forgotIntro: "Nhập email tài khoản để nhận liên kết đặt lại mật khẩu.",
  recoverySent:
    "Nếu email có tài khoản phù hợp, GAVIX sẽ gửi liên kết khôi phục. Hãy kiểm tra cả thư rác.",
  noEmail:
    "Tài khoản cũ chưa có email. Hãy tiếp tục dùng phương thức đăng nhập đã liên kết.",
  email: "Email",
  handle: "Tên tài khoản",
  password: "Mật khẩu",
  confirm: "Nhập lại mật khẩu",
  handleHelp: "3–32 ký tự: chữ thường, số và dấu gạch dưới.",
  passwordHelp: "12–128 ký tự. Nên dùng một cụm từ riêng, khó đoán.",
  show: "Hiện mật khẩu",
  hide: "Ẩn mật khẩu",
  mismatch: "Hai mật khẩu chưa khớp.",
  submitReset: "Gửi liên kết khôi phục",
  newPassword: "Mật khẩu mới",
  savePassword: "Đặt lại mật khẩu",
  verify: "Xác minh email",
  verifyIntro: "Bấm xác nhận để hoàn tất xác minh email của bạn.",
  verifySuccess:
    "Email đã được xác minh. Bạn có thể tiếp tục với tài khoản GAVIX.",
  resetIntro:
    "Đặt mật khẩu mới cho GAVIX. Các phiên đăng nhập cũ sẽ được kết thúc.",
  resetSuccess: "Đã đổi mật khẩu và kết thúc các phiên cũ. Hãy đăng nhập lại.",
  invalidLink: "Liên kết thiếu token hoặc không hợp lệ. Hãy yêu cầu email mới.",
  checkEmail:
    "Nếu thông tin phù hợp, GAVIX sẽ gửi email hướng dẫn. Kiểm tra cả thư rác. Nếu đã có tài khoản, hãy đăng nhập hoặc dùng Quên mật khẩu.",
  disabled: "Đăng nhập bằng email đang được chuẩn bị. Vui lòng quay lại sau.",
  loading: "Đang tải…",
  sending: "Đang xử lý…",
  retry: "Thử lại",
  backLogin: "Về trang đăng nhập",
  or: "hoặc tiếp tục với",
  haveAccount: "Đã có tài khoản?",
  noAccount: "Chưa có tài khoản?",
  challengeLabel: "Xác minh chống bot",
  challengeWaiting: "Hoàn tất xác minh chống bot trước khi tiếp tục.",
  challengeError: "Chưa thể xác minh. Kiểm tra kết nối và thử lại.",
  challengeExpired: "Xác minh đã hết hạn. Vui lòng xác minh lại.",
  verified: "Email đã xác minh",
  unverified: "Email chưa xác minh",
  resend: "Gửi lại email xác minh",
  verificationSent:
    "Yêu cầu đã được tiếp nhận. Hãy kiểm tra hộp thư và thư rác để xác minh email.",
  unverifiedHelp:
    "Bạn đã đăng nhập. Hãy xác minh email để sử dụng các tính năng yêu cầu email đã xác minh.",
  account: "Về tài khoản",
  privacy: "Turnstile của Cloudflare giúp bảo vệ biểu mẫu khỏi bot.",
  errors: {
    HANDLE_TAKEN:
      "Tên tài khoản đã được sử dụng. Hãy chọn tên khác hoặc đăng nhập nếu đây là tài khoản của bạn.",
    EMAIL_REQUIRED: "Tài khoản chưa có email để xác minh.",
    INVALID_CREDENTIALS: "Email hoặc mật khẩu không đúng.",
    PASSWORD_TOO_WEAK:
      "Mật khẩu quá dễ đoán. Hãy dùng cụm từ riêng từ 12 đến 128 ký tự.",
    TOKEN_INVALID_OR_EXPIRED:
      "Liên kết đã hết hạn hoặc đã dùng. Hãy yêu cầu email mới.",
    RATE_LIMITED: "Bạn đã thử quá nhiều lần. Vui lòng chờ rồi thử lại.",
    CHALLENGE_REQUIRED: "Vui lòng hoàn tất xác minh chống bot.",
    CHALLENGE_FAILED:
      "Xác minh không hợp lệ hoặc đã hết hạn. Hãy xác minh lại.",
    CHALLENGE_UNAVAILABLE:
      "Dịch vụ xác minh đang gián đoạn. Vui lòng thử lại sau.",
    FEATURE_DISABLED: "Đăng nhập bằng email chưa khả dụng.",
    VALIDATION_FAILED: "Kiểm tra lại các thông tin đã nhập.",
    fallback: "Chưa thể hoàn tất yêu cầu. Vui lòng thử lại.",
  },
};
const en: typeof vi = {
  login: "Sign in with email",
  register: "Create an account",
  forgot: "Forgot password",
  intro: "Use your email and password or a linked account.",
  forgotIntro: "Enter your account email to receive a password reset link.",
  recoverySent:
    "If this email belongs to an eligible account, GAVIX will send a recovery link. Check your spam folder too.",
  noEmail:
    "This legacy account has no email address. Continue using your linked sign-in method.",
  email: "Email",
  handle: "Username",
  password: "Password",
  confirm: "Confirm password",
  handleHelp: "3–32 characters: lowercase letters, numbers and underscores.",
  passwordHelp: "12–128 characters. Choose a unique, hard-to-guess passphrase.",
  show: "Show password",
  hide: "Hide password",
  mismatch: "The passwords do not match.",
  submitReset: "Send recovery link",
  newPassword: "New password",
  savePassword: "Reset password",
  verify: "Verify email",
  verifyIntro: "Confirm below to verify your email address.",
  verifySuccess: "Email verified. You can continue with your GAVIX account.",
  resetIntro:
    "Set a new GAVIX password. All previous sessions will be signed out.",
  resetSuccess:
    "Password changed and previous sessions signed out. Please sign in again.",
  invalidLink:
    "This link is missing a valid token. Please request a new email.",
  checkEmail:
    "If the details are eligible, GAVIX will email instructions. Check your spam folder too. If you already have an account, sign in or use Forgot password.",
  disabled: "Email sign-in is being prepared. Please check back later.",
  loading: "Loading…",
  sending: "Working…",
  retry: "Try again",
  backLogin: "Back to sign in",
  or: "or continue with",
  haveAccount: "Already have an account?",
  noAccount: "New to GAVIX?",
  challengeLabel: "Bot protection",
  challengeWaiting: "Complete the bot check to continue.",
  challengeError:
    "Verification could not finish. Check your connection and try again.",
  challengeExpired: "Verification expired. Please verify again.",
  verified: "Email verified",
  unverified: "Email not verified",
  resend: "Resend verification email",
  verificationSent:
    "Request received. Check your inbox and spam folder to verify your email.",
  unverifiedHelp:
    "You are signed in. Verify your email to use features that require a verified address.",
  account: "Go to account",
  privacy: "Cloudflare Turnstile helps protect this form from bots.",
  errors: {
    HANDLE_TAKEN:
      "This username is already in use. Choose another, or sign in if this is your account.",
    EMAIL_REQUIRED: "This account has no email address to verify.",
    INVALID_CREDENTIALS: "The email or password is incorrect.",
    PASSWORD_TOO_WEAK:
      "This password is too easy to guess. Choose a unique passphrase of 12–128 characters.",
    TOKEN_INVALID_OR_EXPIRED:
      "This link has expired or was already used. Request a new email.",
    RATE_LIMITED: "Too many attempts. Please wait before trying again.",
    CHALLENGE_REQUIRED: "Please complete the bot check.",
    CHALLENGE_FAILED:
      "Verification is invalid or expired. Please verify again.",
    CHALLENGE_UNAVAILABLE:
      "Verification is temporarily unavailable. Please try again later.",
    FEATURE_DISABLED: "Email sign-in is not available yet.",
    VALIDATION_FAILED: "Please check the details you entered.",
    fallback: "We couldn’t complete the request. Please try again.",
  },
};
export function accountWords(locale: Locale) {
  return locale === "vi" ? vi : en;
}
export function accountError(locale: Locale, code: string) {
  const errors = accountWords(locale).errors;
  return Object.hasOwn(errors, code)
    ? errors[code as keyof typeof errors]
    : errors.fallback;
}
