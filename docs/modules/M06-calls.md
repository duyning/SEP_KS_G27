# M06 · Tài khoản và phân quyền

Tìm mã H để tra ngược điểm gọi. Các kiểu dữ liệu và điều kiện là phần trích của khai báo hoặc thân hàm. Dấu … thay cho literal hoặc phần rút gọn. Khi nhiều overload cùng tên, mở dòng định nghĩa để kiểm tra. Các liên kết sâu được giới hạn theo cột, danh sách lời gọi bên dưới chứa đối số.

[Tiến độ chung](../DOCUMENTATION_PROGRESS.md) · [Tệp](../FILE_INDEX.md) · [Điểm vào HTTP](../API_DOCUMENTATION.md)


## [frontend/reference/auth/js/app.js](../../frontend/reference/auth/js/app.js)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H00046 getSystemAccounts](../../frontend/reference/auth/js/app.js#L63) | [H00050 performQuickLogin](../../frontend/reference/auth/js/app.js#L311) | — | `Identifier` | — | — | `raw` · `Array.isArray(stored) && stored.length > 0` · `idx > -1` · `e` |
| [H00047 setError](../../frontend/reference/auth/js/app.js#L129) | [H00050 performQuickLogin](../../frontend/reference/auth/js/app.js#L311)<br>[H00051 fillLoginForm](../../frontend/reference/auth/js/app.js#L364) | `field, text = …` | — | — | — | `errorEl` · `inputEl` · `text` |
| [H00048 showAlert](../../frontend/reference/auth/js/app.js#L153) | [H00050 performQuickLogin](../../frontend/reference/auth/js/app.js#L311)<br>[H00051 fillLoginForm](../../frontend/reference/auth/js/app.js#L364) | `text, type = …` | — | — | — | `!text` |
| [H00049 validateIdentifier](../../frontend/reference/auth/js/app.js#L177) | — | `value` | `LogicalExpression` | — | — | — |
| [H00050 performQuickLogin](../../frontend/reference/auth/js/app.js#L311) | — | `identifierValue, passwordValue, defaultRedirect` | — | [H00047 setError](../../frontend/reference/auth/js/app.js#L129)<br>[H00048 showAlert](../../frontend/reference/auth/js/app.js#L153)<br>[H00046 getSystemAccounts](../../frontend/reference/auth/js/app.js#L63) | — | `identifierInput` · `passwordInput` · `submitBtn` · `!account` |
| [H00051 fillLoginForm](../../frontend/reference/auth/js/app.js#L364) | — | `identifierValue, passwordValue, accountLabel` | — | [H00047 setError](../../frontend/reference/auth/js/app.js#L129)<br>[H00048 showAlert](../../frontend/reference/auth/js/app.js#L153) | — | `identifierInput` · `passwordInput` |

## [frontend/reference/auth/js/register.js](../../frontend/reference/auth/js/register.js)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H00052 setRegError](../../frontend/reference/auth/js/register.js#L45) | — | `field, text = …` | — | — | — | `errorEl` · `inputEl` · `text` |
| [H00053 showRegAlert](../../frontend/reference/auth/js/register.js#L67) | — | `text, type = …` | — | — | — | `!registerMessageBox` · `!text` · `registerMessageText` · `registerAlertIcon` |
| [H00054 validateRegIdentifier](../../frontend/reference/auth/js/register.js#L91) | — | `value` | `LogicalExpression` | — | — | — |

## [frontend/scripts/check-auth-mobile.cjs](../../frontend/scripts/check-auth-mobile.cjs)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H00065 checkAuthLayout](../../frontend/scripts/check-auth-mobile.cjs#L16) | — | `page, screen` | `ObjectExpression` | — | — | `screen === 'login'` · `action` |
| [H00066 mockAPI](../../frontend/scripts/check-auth-mobile.cjs#L41) | — | `route` | `CallExpression` | — | — | `request.method() === 'POST'` · `action.endsWith('/otp/send')` · `action.endsWith('/otp/verify')` · `body.code !== '012345'` |

## [frontend/scripts/check-profile-mobile.cjs](../../frontend/scripts/check-profile-mobile.cjs)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H00233 ok](../../frontend/scripts/check-profile-mobile.cjs#L9) | — | `data` | `CallExpression` | — | — | — |
| [H00234 choose](../../frontend/scripts/check-profile-mobile.cjs#L15) | — | `tab` | — | — | — | `!await page.locator('.profile-sidebar [data-tab="'+tab+'"]').isVisible()` |

## [frontend/scripts/check-profile-phone-otp.cjs](../../frontend/scripts/check-profile-phone-otp.cjs)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H00235 ok](../../frontend/scripts/check-profile-phone-otp.cjs#L15) | — | `data` | `CallExpression` | — | — | — |
| [H00236 bad](../../frontend/scripts/check-profile-phone-otp.cjs#L15) | — | `message, status=400` | `CallExpression` | — | — | — |

## [frontend/src/components/AuthLayout.jsx](../../frontend/src/components/AuthLayout.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H00374 Brand](../../frontend/src/components/AuthLayout.jsx#L18) | — | `{ compact = false }` | `JSXElement` | — | — | `compact` |
| [H00375 AuthLayout](../../frontend/src/components/AuthLayout.jsx#L37) | — | `{ children }` | `JSXElement` | — | — | — |

## [frontend/src/components/GoogleSignIn.jsx](../../frontend/src/components/GoogleSignIn.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H00548 loadGoogleIdentity](../../frontend/src/components/GoogleSignIn.jsx#L20) | [H00550 GoogleSignIn](../../frontend/src/components/GoogleSignIn.jsx#L58) | — | `CallExpression` · `Identifier` | [H00549 fail](../../frontend/src/components/GoogleSignIn.jsx#L30) | — | `window.google?.accounts?.id` · `!googleScript` |
| [H00549 fail](../../frontend/src/components/GoogleSignIn.jsx#L30) | [H00548 loadGoogleIdentity](../../frontend/src/components/GoogleSignIn.jsx#L20) | — | — | — | — | — |
| [H00550 GoogleSignIn](../../frontend/src/components/GoogleSignIn.jsx#L58) | — | `{ onCredential, disabled }` | `ArrowFunctionExpression` · `NullLiteral` · `JSXElement` | [H00548 loadGoogleIdentity](../../frontend/src/components/GoogleSignIn.jsx#L20) | — | `!clientId` · `!active` · `active` |
| [H00551 callback](../../frontend/src/components/GoogleSignIn.jsx#L86) | — | `{ credential }` | — | — | — | `active` |

## [frontend/src/components/PasswordRecoveryDialog.jsx](../../frontend/src/components/PasswordRecoveryDialog.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H00692 PasswordRecoveryDialog](../../frontend/src/components/PasswordRecoveryDialog.jsx#L26) | — | `{ user, initialIdentifier = …, onClose, onComplete }` | `ArrowFunctionExpression` · `JSXElement` | [H02941 passwordRecoveryApi](../../frontend/src/services/password-recovery.js#L58)<br>[H02940 recoveryContacts](../../frontend/src/services/password-recovery.js#L44)<br>[H03524 subscribeUiClock](../../frontend/src/services/ui-clock.js#L25)<br>[H03525 stopUiClock](../../frontend/src/services/ui-clock.js#L35)<br>[H02938 recoveryIdentifier](../../frontend/src/services/password-recovery.js#L18) | — | `profile` · `step === 'password'` · `index === ['contact', 'code', 'password'].indexOf(step)` · `step === 'contact'` · `fields.identifier` · `fields.code` · `remaining` · `show` … |
| [H00693 api](../../frontend/src/components/PasswordRecoveryDialog.jsx#L30) | — | — | `CallExpression` | — | — | — |
| [H00694 run](../../frontend/src/components/PasswordRecoveryDialog.jsx#L62) | [H00695 send](../../frontend/src/components/PasswordRecoveryDialog.jsx#L78)<br>[H00696 submit](../../frontend/src/components/PasswordRecoveryDialog.jsx#L89) | `action, work` | — | — | — | `lock.current` · `err.name !== 'AbortError'` · `!controller.current?.signal.aborted` · `err` |
| [H00695 send](../../frontend/src/components/PasswordRecoveryDialog.jsx#L78) | [H00696 submit](../../frontend/src/components/PasswordRecoveryDialog.jsx#L89) · [E00497](../../frontend/src/components/PasswordRecoveryDialog.jsx#L124) | — | — | [H00694 run](../../frontend/src/components/PasswordRecoveryDialog.jsx#L62) | — | `!contact` |
| [H00696 submit](../../frontend/src/components/PasswordRecoveryDialog.jsx#L89) | [E00492](../../frontend/src/components/PasswordRecoveryDialog.jsx#L114) | `event` | `CallExpression` | [H00695 send](../../frontend/src/components/PasswordRecoveryDialog.jsx#L78)<br>[H00694 run](../../frontend/src/components/PasswordRecoveryDialog.jsx#L62)<br>[H02939 passwordErrors](../../frontend/src/services/password-recovery.js#L30)<br>[H02655 getToken](../../frontend/src/services/auth.js#L17) | — | `step === 'contact'` · `step === 'code'` · `!/^\d{6}$/.test(code)` · `Object.keys(next).length` · `profile && getToken() !== passwordSession` |
| [H00697 changeContact](../../frontend/src/components/PasswordRecoveryDialog.jsx#L107) | [E00495](../../frontend/src/components/PasswordRecoveryDialog.jsx#L120) | — | — | — | — | — |

## [frontend/src/components/ProfilePhoneOtp.jsx](../../frontend/src/components/ProfilePhoneOtp.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H00707 digits](../../frontend/src/components/ProfilePhoneOtp.jsx#L24) | [H00712 edit](../../frontend/src/components/ProfilePhoneOtp.jsx#L91)<br>[H00714 paste](../../frontend/src/components/ProfilePhoneOtp.jsx#L105) | `value` | `CallExpression` | — | — | — |
| [H00708 clock](../../frontend/src/components/ProfilePhoneOtp.jsx#L31) | [H00710 ProfilePhoneOtp](../../frontend/src/components/ProfilePhoneOtp.jsx#L47) | `seconds` | `TemplateLiteral` | — | — | — |
| [H00709 displayPhone](../../frontend/src/components/ProfilePhoneOtp.jsx#L39) | [H00710 ProfilePhoneOtp](../../frontend/src/components/ProfilePhoneOtp.jsx#L47) | `phone` | `ConditionalExpression` | — | — | `/^0\d{9}$/.test(phone)` |
| [H00710 ProfilePhoneOtp](../../frontend/src/components/ProfilePhoneOtp.jsx#L47) | — | `{challenge,onClose,onVerified,preview=false,embedded=false,onBusyChange}` | `ArrowFunctionExpression` · `ConditionalExpression` | [H02655 getToken](../../frontend/src/services/auth.js#L17)<br>[H03524 subscribeUiClock](../../frontend/src/services/ui-clock.js#L25)<br>[H03525 stopUiClock](../../frontend/src/services/ui-clock.js#L35)<br>[H00709 displayPhone](../../frontend/src/components/ProfilePhoneOtp.jsx#L39)<br>[H00712 edit](../../frontend/src/components/ProfilePhoneOtp.jsx#L91)<br>[H00713 selectPosition](../../frontend/src/components/ProfilePhoneOtp.jsx#L98)<br>[H00708 clock](../../frontend/src/components/ProfilePhoneOtp.jsx#L31) | — | `window.matchMedia('(hover: hover) and (pointer: fine)').matches` · `focused` · `fieldInvalid` · `verified` · `focused&&!busy&&!verified&&Math.min(caret,5)===index` · `code[index]` · `error` · `expired` … |
| [H00711 containTab](../../frontend/src/components/ProfilePhoneOtp.jsx#L70) | — | `event` | — | — | — | `event.key!=='Tab'` · `!controls.length` · `event.shiftKey` |
| [H00712 edit](../../frontend/src/components/ProfilePhoneOtp.jsx#L91) | [H00710 ProfilePhoneOtp](../../frontend/src/components/ProfilePhoneOtp.jsx#L47)<br>[H00714 paste](../../frontend/src/components/ProfilePhoneOtp.jsx#L105)<br>[H00715 resend](../../frontend/src/components/ProfilePhoneOtp.jsx#L120) · [E00508](../../frontend/src/components/ProfilePhoneOtp.jsx#L163) | `value, position` | — | [H00707 digits](../../frontend/src/components/ProfilePhoneOtp.jsx#L24) | — | — |
| [H00713 selectPosition](../../frontend/src/components/ProfilePhoneOtp.jsx#L98) | [H00710 ProfilePhoneOtp](../../frontend/src/components/ProfilePhoneOtp.jsx#L47) · [E00513](../../frontend/src/components/ProfilePhoneOtp.jsx#L165) | `position` | — | — | — | — |
| [H00714 paste](../../frontend/src/components/ProfilePhoneOtp.jsx#L105) | [E00509](../../frontend/src/components/ProfilePhoneOtp.jsx#L164) | `event` | — | [H00707 digits](../../frontend/src/components/ProfilePhoneOtp.jsx#L24)<br>[H00712 edit](../../frontend/src/components/ProfilePhoneOtp.jsx#L91) | — | `!text` · `text.length===6` |
| [H00715 resend](../../frontend/src/components/ProfilePhoneOtp.jsx#L120) | [E00514](../../frontend/src/components/ProfilePhoneOtp.jsx#L172) | — | — | [H00712 edit](../../frontend/src/components/ProfilePhoneOtp.jsx#L91)<br>[H02667 authApi.sendPhoneOtp](../../frontend/src/services/auth.js#L151) | — | `lock.current&#124;&#124;retry>0` · `preview` · `e` |
| [H00716 submit](../../frontend/src/components/ProfilePhoneOtp.jsx#L136) | [E00507](../../frontend/src/components/ProfilePhoneOtp.jsx#L156) | `event` | — | [H02668 authApi.verifyPhoneOtp](../../frontend/src/services/auth.js#L157)<br>[H02655 getToken](../../frontend/src/services/auth.js#L17) | — | `lock.current&#124;&#124;(!verified&&(code.length!==6&#124;&#124;expired))` · `preview` · `verified` · `!approved` · `session.current!==getToken()` · `message.includes('xác minh OTP')` · `approved` · `expired&#124;&#124;/Mã OTP đã hết hạn&#124;Mã đã hết hạn/.test(message)` … |

## [frontend/src/context/AuthContext.jsx](../../frontend/src/context/AuthContext.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01879 AuthProvider](../../frontend/src/context/AuthContext.jsx#L25) | — | `{ children }` | `CallExpression` · `ArrowFunctionExpression` · `JSXElement` | [H02699 startCommunityRealtime](../../frontend/src/services/community-live.js#L45)<br>[H02655 getToken](../../frontend/src/services/auth.js#L17)<br>[H02664 authApi.me](../../frontend/src/services/auth.js#L137)<br>[H01882 current](../../frontend/src/context/AuthContext.jsx#L83)<br>[H02656 clearToken](../../frontend/src/services/auth.js#L24) | — | `!loading` · `!token` · `current()` · `!current()` · `[401, 403].includes(error.status)` |
| [H01880 cancelLogout](../../frontend/src/context/AuthContext.jsx#L55) | [H01881 expire](../../frontend/src/context/AuthContext.jsx#L66)<br>[H01883 acceptSession](../../frontend/src/context/AuthContext.jsx#L98)<br>[H01891 endPasswordSession](../../frontend/src/context/AuthContext.jsx#L183) · [E02322](../../frontend/src/context/AuthContext.jsx#L188) | — | — | — | — | `logoutTrigger.current?.isConnected` |
| [H01881 expire](../../frontend/src/context/AuthContext.jsx#L66) | — | — | — | [H01880 cancelLogout](../../frontend/src/context/AuthContext.jsx#L55) | — | — |
| [H01882 current](../../frontend/src/context/AuthContext.jsx#L83) | [H01879 AuthProvider](../../frontend/src/context/AuthContext.jsx#L25) | — | `LogicalExpression` | [H02655 getToken](../../frontend/src/services/auth.js#L17) | — | — |
| [H01883 acceptSession](../../frontend/src/context/AuthContext.jsx#L98) | [H01884 login](../../frontend/src/context/AuthContext.jsx#L104)<br>[H01885 loginWithGoogle](../../frontend/src/context/AuthContext.jsx#L110)<br>[H01886 register](../../frontend/src/context/AuthContext.jsx#L116) | `data, remember` | — | [H01880 cancelLogout](../../frontend/src/context/AuthContext.jsx#L55)<br>[H02657 saveToken](../../frontend/src/services/auth.js#L37) | — | — |
| [H01884 login](../../frontend/src/context/AuthContext.jsx#L104) | — | `values, remember` | — | [H02660 authApi.login](../../frontend/src/services/auth.js#L109)<br>[H01883 acceptSession](../../frontend/src/context/AuthContext.jsx#L98) | — | `version===sessionVersion.current` |
| [H01885 loginWithGoogle](../../frontend/src/context/AuthContext.jsx#L110) | — | `idToken, remember` | — | [H02671 authApi.googleLogin](../../frontend/src/services/auth.js#L175)<br>[H01883 acceptSession](../../frontend/src/context/AuthContext.jsx#L98) | — | `version===sessionVersion.current` |
| [H01886 register](../../frontend/src/context/AuthContext.jsx#L116) | — | `values` | — | [H02661 authApi.register](../../frontend/src/services/auth.js#L115)<br>[H01883 acceptSession](../../frontend/src/context/AuthContext.jsx#L98) | — | `version===sessionVersion.current` |
| [H01887 updateProfile](../../frontend/src/context/AuthContext.jsx#L124) | — | `values` | `Identifier` | [H02666 authApi.updateProfile](../../frontend/src/services/auth.js#L145)<br>[H02655 getToken](../../frontend/src/services/auth.js#L17) | — | `version === sessionVersion.current && getToken()` |
| [H01888 refreshUser](../../frontend/src/context/AuthContext.jsx#L136) | — | — | `Identifier` | [H02664 authApi.me](../../frontend/src/services/auth.js#L137)<br>[H02655 getToken](../../frontend/src/services/auth.js#L17) | — | `version === sessionVersion.current && getToken()` |
| [H01889 logout](../../frontend/src/context/AuthContext.jsx#L146) | — | — | `MemberExpression` · `Identifier` | [H01890 execute](../../frontend/src/context/AuthContext.jsx#L157) | — | `logoutTask.current` · `logoutTask.current === task` |
| [H01890 execute](../../frontend/src/context/AuthContext.jsx#L157) | [H01889 logout](../../frontend/src/context/AuthContext.jsx#L146) | — | `BooleanLiteral` · `BinaryExpression` | [H02665 authApi.logout](../../frontend/src/services/auth.js#L139)<br>[H02656 clearToken](../../frontend/src/services/auth.js#L24) | — | `user` · `menuTrigger` · `!confirmed &#124;&#124; version !== sessionVersion.current` · `catch` |
| [H01891 endPasswordSession](../../frontend/src/context/AuthContext.jsx#L183) | — | — | — | [H01880 cancelLogout](../../frontend/src/context/AuthContext.jsx#L55)<br>[H02656 clearToken](../../frontend/src/services/auth.js#L24) | — | — |
| [H01892 retry](../../frontend/src/context/AuthContext.jsx#L187) | — | — | `CallExpression` | — | — | — |
| [H01893 useAuth](../../frontend/src/context/AuthContext.jsx#L192) | [H00328 ScreenRoute](../../frontend/src/App.jsx#L44)<br>[H00330 App](../../frontend/src/App.jsx#L107)<br>[H00361 AccommodationRecommendations](../../frontend/src/components/AccommodationRecommendations.jsx#L36)<br>[H00442 CommunityPostFooter](../../frontend/src/components/CommunityPostFooter.jsx#L28)<br>[H00468 useCommunityLoad](../../frontend/src/components/CommunityUI.jsx#L23)<br>[H00586 HostManagementChrome](../../frontend/src/components/HostManagementShell.jsx#L134)<br>[H00592 HostInlinePropertySelect](../../frontend/src/components/HostManagementShell.jsx#L324)<br>[H00614 HostPlanProvider](../../frontend/src/components/HostPlans.jsx#L110)<br>[H00621 HostPlanPage](../../frontend/src/components/HostPlans.jsx#L229)<br>[H00630 HostRegistrationBanner](../../frontend/src/components/HostRegistrationBanner.jsx#L58)<br>[H00680 NotificationBell](../../frontend/src/components/NotificationBell.jsx#L26)<br>[H00691 OperationsLink](../../frontend/src/components/OperationsLink.jsx#L19)<br>[H00812 RoomBillingPage](../../frontend/src/components/RoomBillingPage.jsx#L161)<br>[H00883 RoomStatusModal](../../frontend/src/components/RoomStatusModal.jsx#L82) … | — | `CallExpression` | — | — | — |

## [frontend/src/pages/AuthPage.jsx](../../frontend/src/pages/AuthPage.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01967 identifierError](../../frontend/src/pages/AuthPage.jsx#L57) | [H01973 sendRegistrationOtp](../../frontend/src/pages/AuthPage.jsx#L267)<br>[H01975 handleRegisterSubmit](../../frontend/src/pages/AuthPage.jsx#L327) | `value` | `StringLiteral` · `Identifier` | — | — | `!value` · `!registerEmail.test(value) && !registerPhone.test(value)` |
| [H01968 AuthPage](../../frontend/src/pages/AuthPage.jsx#L71) | — | `{ registerMode = false }` | `ArrowFunctionExpression` · `JSXElement` · `JSXFragment` | [H01893 useAuth](../../frontend/src/context/AuthContext.jsx#L192)<br>[H00700 useToast](../../frontend/src/components/PortalUI.jsx#L45)<br>[H02616 sessionDestination](../../frontend/src/routing/session-destination.js#L19)<br>[H01974 verifyRegistrationOtp](../../frontend/src/pages/AuthPage.jsx#L295) | — | `location.state?.passwordChanged` · `isFlipped` · `!resendAt` · `!verification` · `isFlipped && otpSent` · `user` · `loginErrors.identifier` · `loginErrors.password` … |
| [H01969 goToRegister](../../frontend/src/pages/AuthPage.jsx#L178) | [E02383](../../frontend/src/pages/AuthPage.jsx#L619) | — | — | — | — | — |
| [H01970 goToLogin](../../frontend/src/pages/AuthPage.jsx#L189) | [E02400](../../frontend/src/pages/AuthPage.jsx#L942) | — | — | — | — | — |
| [H01971 handleLoginSubmit](../../frontend/src/pages/AuthPage.jsx#L204) | [E02376](../../frontend/src/pages/AuthPage.jsx#L499) | `e` | — | — | — | `loginBusy` · `!id` · `!loginPassword` · `Object.keys(nextErrors).length > 0` · `err` |
| [H01972 handleGoogleCredential](../../frontend/src/pages/AuthPage.jsx#L241) | [E02382](../../frontend/src/pages/AuthPage.jsx#L608) | `credential` | — | — | — | `loginBusy &#124;&#124; isFlipped` · `!credential` · `err` |
| [H01973 sendRegistrationOtp](../../frontend/src/pages/AuthPage.jsx#L267) | [E02389](../../frontend/src/pages/AuthPage.jsx#L755) | — | — | [H01967 identifierError](../../frontend/src/pages/AuthPage.jsx#L57)<br>[H02662 authApi.sendRegistrationOtp](../../frontend/src/services/auth.js#L121) | — | `otpAction &#124;&#124; resendAt &#124;&#124; verification &#124;&#124; regBusy` · `error` · `err` |
| [H01974 verifyRegistrationOtp](../../frontend/src/pages/AuthPage.jsx#L295) | [H01968 AuthPage](../../frontend/src/pages/AuthPage.jsx#L71) · [E02391](../../frontend/src/pages/AuthPage.jsx#L788) · [E02392](../../frontend/src/pages/AuthPage.jsx#L796) | — | — | [H02663 authApi.verifyRegistrationOtp](../../frontend/src/services/auth.js#L129) | — | `otpAction &#124;&#124; !otpSent &#124;&#124; regBusy` · `!/^[0-9]{6}$/.test(otpCode)` · `err` |
| [H01975 handleRegisterSubmit](../../frontend/src/pages/AuthPage.jsx#L327) | [E02386](../../frontend/src/pages/AuthPage.jsx#L686) | `e` | — | [H01967 identifierError](../../frontend/src/pages/AuthPage.jsx#L57) | — | `regBusy &#124;&#124; otpAction` · `!fullName` · `fullName.length < 2` · `invalidIdentifier` · `!verification &#124;&#124; verification.expiresAt <= Date.now()` · `!regPassword` · `!registerPassword.test(regPassword)` · `new TextEncoder().encode(regPassword).length > 72` … |

## [frontend/src/pages/InitialPasswordPage.jsx](../../frontend/src/pages/InitialPasswordPage.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H02040 InitialPasswordPage](../../frontend/src/pages/InitialPasswordPage.jsx#L28) | — | — | `JSXElement` | [H01893 useAuth](../../frontend/src/context/AuthContext.jsx#L192)<br>[H02041 update](../../frontend/src/pages/InitialPasswordPage.jsx#L52) | — | `errors.newPassword` · `busy` |
| [H02041 update](../../frontend/src/pages/InitialPasswordPage.jsx#L52) | [H02040 InitialPasswordPage](../../frontend/src/pages/InitialPasswordPage.jsx#L28) · [E02527](../../frontend/src/pages/InitialPasswordPage.jsx#L108) · [E02528](../../frontend/src/pages/InitialPasswordPage.jsx#L111) · [E02529](../../frontend/src/pages/InitialPasswordPage.jsx#L116) | `key, value` | — | — | — | — |
| [H02042 submit](../../frontend/src/pages/InitialPasswordPage.jsx#L66) | [E02526](../../frontend/src/pages/InitialPasswordPage.jsx#L105) | `event` | — | [H02939 passwordErrors](../../frontend/src/services/password-recovery.js#L30)<br>[H02655 getToken](../../frontend/src/services/auth.js#L17)<br>[H02670 authApi.changePassword](../../frontend/src/services/auth.js#L169) | — | `pending.current` · `!oldPassword` · `!validation.newPassword && !strongPassword.test(newPassword)` · `invalid.length` · `token !== getToken()` · `failure` |

## [frontend/src/pages/ProfilePage.jsx](../../frontend/src/pages/ProfilePage.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H02053 profileValues](../../frontend/src/pages/ProfilePage.jsx#L35) | [H02054 ProfilePage](../../frontend/src/pages/ProfilePage.jsx#L46)<br>[H02061 uploadAvatar](../../frontend/src/pages/ProfilePage.jsx#L152)<br>[H02067 onClick](../../frontend/src/pages/ProfilePage.jsx#L223) | `user` | `ObjectExpression` | — | — | — |
| [H02054 ProfilePage](../../frontend/src/pages/ProfilePage.jsx#L46) | — | — | `ArrowFunctionExpression` · `JSXFragment` | [H01893 useAuth](../../frontend/src/context/AuthContext.jsx#L192)<br>[H01937 useUpcomingViewings](../../frontend/src/hooks/useUpcomingViewings.js#L23)<br>[H00700 useToast](../../frontend/src/components/PortalUI.jsx#L45)<br>[H02053 profileValues](../../frontend/src/pages/ProfilePage.jsx#L35) | — | `import.meta.env.DEV&&params.get('otpPreview')==='1'` · `tabs.includes(params.get('tab'))` · `!editing` · `params.get('edit')==='phone'` · `!accountMenuOpen` · `isOperator` · `isHost` · `busy` |
| [H02055 close](../../frontend/src/pages/ProfilePage.jsx#L77) | — | `event` | — | — | — | `event.key==='Escape'` |
| [H02056 showErrors](../../frontend/src/pages/ProfilePage.jsx#L91) | [H02059 saveProfile](../../frontend/src/pages/ProfilePage.jsx#L119)<br>[H02062 validatePassword](../../frontend/src/pages/ProfilePage.jsx#L169) | `next` | `BooleanLiteral` | — | — | `key` |
| [H02057 fail](../../frontend/src/pages/ProfilePage.jsx#L99) | [H02059 saveProfile](../../frontend/src/pages/ProfilePage.jsx#L119)<br>[H02061 uploadAvatar](../../frontend/src/pages/ProfilePage.jsx#L152)<br>[H02063 changePassword](../../frontend/src/pages/ProfilePage.jsx#L182) | `error` | — | — | — | — |
| [H02058 closePhoneOtp](../../frontend/src/pages/ProfilePage.jsx#L106) | [E02575](../../frontend/src/pages/ProfilePage.jsx#L253) | — | — | — | — | `params.has('otpPreview')` · `save?.getClientRects().length` |
| [H02059 saveProfile](../../frontend/src/pages/ProfilePage.jsx#L119) | [H02069 onSubmit](../../frontend/src/pages/ProfilePage.jsx#L252) | — | — | [H02056 showErrors](../../frontend/src/pages/ProfilePage.jsx#L91)<br>[H02060 normalize](../../frontend/src/pages/ProfilePage.jsx#L136)<br>[H02667 authApi.sendPhoneOtp](../../frontend/src/services/auth.js#L151)<br>[H02057 fail](../../frontend/src/pages/ProfilePage.jsx#L99) | — | `busy` · `!payload.fullName` · `payload.fullName.length>100` · `payload.phoneNumber&&!/^(0&#124;\+84)[35789]\d{8}$/.test(payload.phoneNumber)` · `user.phoneNumber&&!payload.phoneNumber` · `showErrors(next)` · `biểu thức tại dòng 66` · `preview` … |
| [H02060 normalize](../../frontend/src/pages/ProfilePage.jsx#L136) | [H02059 saveProfile](../../frontend/src/pages/ProfilePage.jsx#L119) | `phone` | `CallExpression` | — | — | — |
| [H02061 uploadAvatar](../../frontend/src/pages/ProfilePage.jsx#L152) | [H02068 onChange](../../frontend/src/pages/ProfilePage.jsx#L241) | `file` | — | [H02053 profileValues](../../frontend/src/pages/ProfilePage.jsx#L35)<br>[H02057 fail](../../frontend/src/pages/ProfilePage.jsx#L99) | — | `!file&#124;&#124;busy` · `!['image/jpeg','image/png','image/webp'].includes(file.type)` · `file.size>2621440` · `error` |
| [H02062 validatePassword](../../frontend/src/pages/ProfilePage.jsx#L169) | [H02069 onSubmit](../../frontend/src/pages/ProfilePage.jsx#L252) | — | — | [H02939 passwordErrors](../../frontend/src/services/password-recovery.js#L30)<br>[H02056 showErrors](../../frontend/src/pages/ProfilePage.jsx#L91) | — | `busy` · `!passwords.oldPassword` · `!showErrors(next)` |
| [H02063 changePassword](../../frontend/src/pages/ProfilePage.jsx#L182) | [E02579](../../frontend/src/pages/ProfilePage.jsx#L253) | — | — | [H02655 getToken](../../frontend/src/services/auth.js#L17)<br>[H02670 authApi.changePassword](../../frontend/src/services/auth.js#L169)<br>[H02064 finishPassword](../../frontend/src/pages/ProfilePage.jsx#L192)<br>[H02057 fail](../../frontend/src/pages/ProfilePage.jsx#L99) | — | `busy&#124;&#124;passwordTask.current` · `getToken()!==passwordSession` · `getToken()===passwordSession` · `error` |
| [H02064 finishPassword](../../frontend/src/pages/ProfilePage.jsx#L192) | [H02063 changePassword](../../frontend/src/pages/ProfilePage.jsx#L182) · [E02574](../../frontend/src/pages/ProfilePage.jsx#L253) | — | — | — | — | — |
| [H02065 signOut](../../frontend/src/pages/ProfilePage.jsx#L201) | [H02067 onClick](../../frontend/src/pages/ProfilePage.jsx#L223) | — | — | — | — | `busy` · `await logout()===false` · `catch` |
| [H02066 selectTab](../../frontend/src/pages/ProfilePage.jsx#L210) | [H02067 onClick](../../frontend/src/pages/ProfilePage.jsx#L223) | `key` | — | — | — | `busy` · `key==='info'` · `window.matchMedia('(max-width:600px)').matches` |
| [H02067 onClick](../../frontend/src/pages/ProfilePage.jsx#L223) | — | `event` | — | [H02066 selectTab](../../frontend/src/pages/ProfilePage.jsx#L210)<br>[H02053 profileValues](../../frontend/src/pages/ProfilePage.jsx#L35)<br>[H02065 signOut](../../frontend/src/pages/ProfilePage.jsx#L201) | — | `tabButton` · `target.closest('#headerApptBox')` · `target.closest('#btnProfilePasswordOtp')` · `target.closest('#btnStartEditProfile')` · `target.closest('#btnCancelEditProfile')&&!busy` · `target.closest('#btnTriggerAvatarUpload')` · `target.closest('#btnSidebarLogout')` · `target.closest('#profileAccountToggle')` … |
| [H02068 onChange](../../frontend/src/pages/ProfilePage.jsx#L241) | — | `event` | — | [H02061 uploadAvatar](../../frontend/src/pages/ProfilePage.jsx#L152) | — | `event.target.id==='avatarFileInput'` · `!name` · `Object.hasOwn(emptyPasswords,name)` |
| [H02069 onSubmit](../../frontend/src/pages/ProfilePage.jsx#L252) | — | `event` | — | [H02059 saveProfile](../../frontend/src/pages/ProfilePage.jsx#L119)<br>[H02062 validatePassword](../../frontend/src/pages/ProfilePage.jsx#L169) | — | `event.target.id==='profileEditForm'` · `event.target.id==='changePasswordForm'` |

## [frontend/src/pages/ProfilePrototype.jsx](../../frontend/src/pages/ProfilePrototype.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H02070 ProfilePrototype](../../frontend/src/pages/ProfilePrototype.jsx#L22) | — | `{user,roleLabel,perks,values,passwords,eyes,editing,tab,errors,busy,accountMenuOpen,onClick,onSubmit,onChange,alert,appointments}` | `JSXElement` | — | — | `user.avatar` · `user.createdAt` · `accountMenuOpen` · `user.role === "ROOM_HOST" &#124;&#124; user.role === "ADMIN"` · `user.role === "USER"` · `tab === "info"` · `tab === "favorites"` · `tab === "appointments"` … |

## [frontend/src/services/auth.js](../../frontend/src/services/auth.js)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H02655 getToken](../../frontend/src/services/auth.js#L17) | [H00599 HostPhoneVerificationModal](../../frontend/src/components/HostPhoneVerificationModal.jsx#L24)<br>[H00601 send](../../frontend/src/components/HostPhoneVerificationModal.jsx#L43)<br>[H00696 submit](../../frontend/src/components/PasswordRecoveryDialog.jsx#L89)<br>[H00710 ProfilePhoneOtp](../../frontend/src/components/ProfilePhoneOtp.jsx#L47)<br>[H00716 submit](../../frontend/src/components/ProfilePhoneOtp.jsx#L136)<br>[H01879 AuthProvider](../../frontend/src/context/AuthContext.jsx#L25)<br>[H01882 current](../../frontend/src/context/AuthContext.jsx#L83)<br>[H01887 updateProfile](../../frontend/src/context/AuthContext.jsx#L124)<br>[H01888 refreshUser](../../frontend/src/context/AuthContext.jsx#L136)<br>[H01910 MessagingProvider](../../frontend/src/context/MessagingContext.jsx#L26)<br>[H01977 BecomeHostPage](../../frontend/src/pages/BecomeHostPage.jsx#L63)<br>[H02042 submit](../../frontend/src/pages/InitialPasswordPage.jsx#L66)<br>[H02063 changePassword](../../frontend/src/pages/ProfilePage.jsx#L182)<br>[H02659 request](../../frontend/src/services/auth.js#L60) | — | `LogicalExpression` | — | — | — |
| [H02656 clearToken](../../frontend/src/services/auth.js#L24) | [H01879 AuthProvider](../../frontend/src/context/AuthContext.jsx#L25)<br>[H01890 execute](../../frontend/src/context/AuthContext.jsx#L157)<br>[H01891 endPasswordSession](../../frontend/src/context/AuthContext.jsx#L183)<br>[H02657 saveToken](../../frontend/src/services/auth.js#L37)<br>[H02659 request](../../frontend/src/services/auth.js#L60)<br>[H03058 onUnauthorized](../../frontend/src/services/realtime.js#L37) | — | — | — | — | — |
| [H02657 saveToken](../../frontend/src/services/auth.js#L37) | [H01883 acceptSession](../../frontend/src/context/AuthContext.jsx#L98) | `token, remember` | — | [H02656 clearToken](../../frontend/src/services/auth.js#L24) | — | `remember` |
| [H02658 constructor](../../frontend/src/services/auth.js#L48) | — | `message, status, fields` | — | — | — | — |
| [H02659 request](../../frontend/src/services/auth.js#L60) | [H00384 CommunityCommentHistoryDialog](../../frontend/src/components/CommunityCommentHistoryDialog.jsx#L24)<br>[H00605 planApi.catalog](../../frontend/src/components/HostPlans.jsx#L54)<br>[H00606 planApi.overview](../../frontend/src/components/HostPlans.jsx#L56)<br>[H00607 planApi.mine](../../frontend/src/components/HostPlans.jsx#L58)<br>[H00608 planApi.list](../../frontend/src/components/HostPlans.jsx#L60)<br>[H00609 planApi.save](../../frontend/src/components/HostPlans.jsx#L67)<br>[H00610 planApi.hosts](../../frontend/src/components/HostPlans.jsx#L77)<br>[H00611 planApi.status](../../frontend/src/components/HostPlans.jsx#L83)<br>[H00612 planApi.grant](../../frontend/src/components/HostPlans.jsx#L89)<br>[H00613 planApi.revoke](../../frontend/src/components/HostPlans.jsx#L96)<br>[H01180 generate](../../frontend/src/components/admin-plans/PlanDescriptionAssist.jsx#L49)<br>[H01744 useHostPlanCheckout](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L105)<br>[H01745 readOrder](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L195)<br>[H02627 publicRequest](../../frontend/src/services/accommodations.js#L32) … | `path, { method = …, body, signal, basePath = …, responseType = …, authenticated = true } = {}` | `CallExpression` · `MemberExpression` | [H02655 getToken](../../frontend/src/services/auth.js#L17)<br>[H02656 clearToken](../../frontend/src/services/auth.js#L24)<br>[H03432 notifyServiceUpdate](../../frontend/src/services/service-live.js#L15) | — | `authenticated` · `authenticated&&readIdentity!==token` · `method==='GET'&&responseType==='json'` · `body && !multipart` · `token` · `cached` · `body` · `multipart` … |
| [H02660 authApi.login](../../frontend/src/services/auth.js#L109) | [H01884 login](../../frontend/src/context/AuthContext.jsx#L104) | `data` | `CallExpression` | [H02659 request](../../frontend/src/services/auth.js#L60) | `A00019` | — |
| [H02661 authApi.register](../../frontend/src/services/auth.js#L115) | [H01886 register](../../frontend/src/context/AuthContext.jsx#L116) | `data` | `CallExpression` | [H02659 request](../../frontend/src/services/auth.js#L60) | `A00018` | — |
| [H02662 authApi.sendRegistrationOtp](../../frontend/src/services/auth.js#L121) | [H01973 sendRegistrationOtp](../../frontend/src/pages/AuthPage.jsx#L267) | `identifier` | `CallExpression` | [H02659 request](../../frontend/src/services/auth.js#L60) | `A00016` | — |
| [H02663 authApi.verifyRegistrationOtp](../../frontend/src/services/auth.js#L129) | [H01974 verifyRegistrationOtp](../../frontend/src/pages/AuthPage.jsx#L295) | `identifier, code` | `CallExpression` | [H02659 request](../../frontend/src/services/auth.js#L60) | `A00017` | — |
| [H02664 authApi.me](../../frontend/src/services/auth.js#L137) | [H01082 ServiceRequestForm](../../frontend/src/components/ServiceRequests.jsx#L42)<br>[H01879 AuthProvider](../../frontend/src/context/AuthContext.jsx#L25)<br>[H01888 refreshUser](../../frontend/src/context/AuthContext.jsx#L136) | `signal` | `CallExpression` | [H02659 request](../../frontend/src/services/auth.js#L60) | `A00022` | — |
| [H02665 authApi.logout](../../frontend/src/services/auth.js#L139) | [H01890 execute](../../frontend/src/context/AuthContext.jsx#L157) | — | `CallExpression` | [H02659 request](../../frontend/src/services/auth.js#L60) | `A00021` | — |
| [H02666 authApi.updateProfile](../../frontend/src/services/auth.js#L145) | [H01887 updateProfile](../../frontend/src/context/AuthContext.jsx#L124) | `data` | `CallExpression` | [H02659 request](../../frontend/src/services/auth.js#L60) | `A00023` | — |
| [H02667 authApi.sendPhoneOtp](../../frontend/src/services/auth.js#L151) | [H00601 send](../../frontend/src/components/HostPhoneVerificationModal.jsx#L43)<br>[H00715 resend](../../frontend/src/components/ProfilePhoneOtp.jsx#L120)<br>[H02059 saveProfile](../../frontend/src/pages/ProfilePage.jsx#L119) | `phoneNumber` | `CallExpression` | [H02659 request](../../frontend/src/services/auth.js#L60) | `A00260` | — |
| [H02668 authApi.verifyPhoneOtp](../../frontend/src/services/auth.js#L157) | [H00716 submit](../../frontend/src/components/ProfilePhoneOtp.jsx#L136) | `phoneNumber, code` | `CallExpression` | [H02659 request](../../frontend/src/services/auth.js#L60) | `A00261` | — |
| [H02669 authApi.confirmPhone](../../frontend/src/services/auth.js#L163) | [H00599 HostPhoneVerificationModal](../../frontend/src/components/HostPhoneVerificationModal.jsx#L24) · [E00364](../../frontend/src/components/HostPhoneVerificationModal.jsx#L57) | `phoneNumber` | `CallExpression` | [H02659 request](../../frontend/src/services/auth.js#L60) | `A00262` | — |
| [H02670 authApi.changePassword](../../frontend/src/services/auth.js#L169) | [H02042 submit](../../frontend/src/pages/InitialPasswordPage.jsx#L66)<br>[H02063 changePassword](../../frontend/src/pages/ProfilePage.jsx#L182) | `data` | `CallExpression` | [H02659 request](../../frontend/src/services/auth.js#L60) | `A00024` | — |
| [H02671 authApi.googleLogin](../../frontend/src/services/auth.js#L175) | [H01885 loginWithGoogle](../../frontend/src/context/AuthContext.jsx#L110) | `idToken` | `CallExpression` | [H02659 request](../../frontend/src/services/auth.js#L60) | `A00020` | — |

## [frontend/src/services/password-recovery.js](../../frontend/src/services/password-recovery.js)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H02938 recoveryIdentifier](../../frontend/src/services/password-recovery.js#L18) | [H00692 PasswordRecoveryDialog](../../frontend/src/components/PasswordRecoveryDialog.jsx#L26)<br>[H02940 recoveryContacts](../../frontend/src/services/password-recovery.js#L44) | `value` | `Identifier` · `ConditionalExpression` | — | — | `text.includes('@')` · `phone.startsWith('+84')` |
| [H02939 passwordErrors](../../frontend/src/services/password-recovery.js#L30) | [H00696 submit](../../frontend/src/components/PasswordRecoveryDialog.jsx#L89)<br>[H02042 submit](../../frontend/src/pages/InitialPasswordPage.jsx#L66)<br>[H02062 validatePassword](../../frontend/src/pages/ProfilePage.jsx#L169) | `password, confirm, current` | `Identifier` | — | — | `!password.trim() &#124;&#124; password.length < 6 &#124;&#124; new TextEncoder().encode(password).length > 72` · `current !== undefined && password === current` · `!confirm &#124;&#124; password !== confirm` |
| [H02940 recoveryContacts](../../frontend/src/services/password-recovery.js#L44) | [H00692 PasswordRecoveryDialog](../../frontend/src/components/PasswordRecoveryDialog.jsx#L26) | `user` | `ArrayExpression` · `CallExpression` | [H02938 recoveryIdentifier](../../frontend/src/services/password-recovery.js#L18) | — | `!user` · `email && !email.endsWith('@hlrcs.user')` · `phone && (user.phoneVerifiedAt &#124;&#124; phoneRegistration)` |
| [H02941 passwordRecoveryApi](../../frontend/src/services/password-recovery.js#L58) | [H00692 PasswordRecoveryDialog](../../frontend/src/components/PasswordRecoveryDialog.jsx#L26) | `profile = false` | `ObjectExpression` | — | — | `profile` |
| [H02942 call](../../frontend/src/services/password-recovery.js#L66) | [H02944 send](../../frontend/src/services/password-recovery.js#L83)<br>[H02945 verify](../../frontend/src/services/password-recovery.js#L97)<br>[H02946 confirm](../../frontend/src/services/password-recovery.js#L108) | `path, body, signal` | `CallExpression` | [H02659 request](../../frontend/src/services/auth.js#L60) | — | — |
| [H02943 timestamp](../../frontend/src/services/password-recovery.js#L73) | [H02944 send](../../frontend/src/services/password-recovery.js#L83)<br>[H02945 verify](../../frontend/src/services/password-recovery.js#L97) | `value` | `LogicalExpression` | — | — | — |
| [H02944 send](../../frontend/src/services/password-recovery.js#L83) | — | `identifier, signal` | `Identifier` | [H02942 call](../../frontend/src/services/password-recovery.js#L66)<br>[H02943 timestamp](../../frontend/src/services/password-recovery.js#L73) | `A00253` · `A00256` | `biểu thức tại dòng 33` · `ApiError` |
| [H02945 verify](../../frontend/src/services/password-recovery.js#L97) | — | `identifier, code, signal` | `Identifier` | [H02942 call](../../frontend/src/services/password-recovery.js#L66)<br>[H02943 timestamp](../../frontend/src/services/password-recovery.js#L73) | `A00254` · `A00257` | `typeof data?.verificationToken !== 'string' &#124;&#124; !data.verificationToken &#124;&#124; !timestamp(data.expiresAt)` · `ApiError` |
| [H02946 confirm](../../frontend/src/services/password-recovery.js#L108) | — | `identifier, verificationToken, newPassword, signal` | `CallExpression` | [H02942 call](../../frontend/src/services/password-recovery.js#L66) | `A00255` · `A00258` | — |

## [frontend/tests/auth-api.test.js](../../frontend/tests/auth-api.test.js)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H03584 storage](../../frontend/tests/auth-api.test.js#L14) | — | — | `ObjectExpression` | — | — | — |
| [H03585 getItem](../../frontend/tests/auth-api.test.js#L14) | — | `key` | `LogicalExpression` | — | — | — |
| [H03586 setItem](../../frontend/tests/auth-api.test.js#L14) | — | `key, value` | `CallExpression` | — | — | — |
| [H03587 removeItem](../../frontend/tests/auth-api.test.js#L14) | — | `key` | `CallExpression` | — | — | — |
| [H03588 respond](../../frontend/tests/auth-api.test.js#L23) | — | `status, data` | — | — | — | — |
| [H03589 listener](../../frontend/tests/auth-api.test.js#L51) | — | — | `UpdateExpression` | — | — | — |

## [frontend/tests/password-recovery.test.js](../../frontend/tests/password-recovery.test.js)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H03696 getItem](../../frontend/tests/password-recovery.test.js#L14) | — | — | `NullLiteral` | — | — | — |
| [H03697 getItem](../../frontend/tests/password-recovery.test.js#L14) | — | — | `NullLiteral` | — | — | — |

## [mobile/scripts/check-auth-backend.cjs](../../mobile/scripts/check-auth-backend.cjs)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H03813 require](../../mobile/scripts/check-auth-backend.cjs#L24) | — | `name` | `ConditionalExpression` | — | — | `name === 'react-native'` |

## [mobile/scripts/check-profile-backend.cjs](../../mobile/scripts/check-profile-backend.cjs)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H03828 require](../../mobile/scripts/check-profile-backend.cjs#L12) | — | `name` | `ConditionalExpression` | — | — | `name==='react-native'` |

## [mobile/src/app/account/security.tsx](../../mobile/src/app/account/security.tsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H03911 SecurityScreen](../../mobile/src/app/account/security.tsx#L16) | — | — | `JSXElement` | [H04973 useAuth](../../mobile/src/context/auth-context.tsx#L56) | — | — |

## [mobile/src/components/auth/auth-field.tsx](../../mobile/src/components/auth/auth-field.tsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H04315 AuthField](../../mobile/src/components/auth/auth-field.tsx#L23) | — | `{ password, ...props }, ref` | `JSXElement` | — | — | `password` |

## [mobile/src/components/auth/auth-footer.tsx](../../mobile/src/components/auth/auth-footer.tsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H04316 AuthFooter](../../mobile/src/components/auth/auth-footer.tsx#L25) | — | `{ mode, onSwitch, disabled = false }: AuthFooterProps` | `JSXElement` | — | — | `isLogin` |

## [mobile/src/components/auth/auth-header.tsx](../../mobile/src/components/auth/auth-header.tsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H04317 AuthHeader](../../mobile/src/components/auth/auth-header.tsx#L28) | — | `{ mode, onBack, disabled = false }: AuthHeaderProps` | `JSXElement` | — | — | `mode === 'register'` |
| [H04318 handleBack](../../mobile/src/components/auth/auth-header.tsx#L34) | [E04599](../../mobile/src/components/auth/auth-header.tsx#L52) | — | — | — | — | `disabled` · `onBack` · `router.canGoBack()` |

## [mobile/src/components/auth/auth-input.tsx](../../mobile/src/components/auth/auth-input.tsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H04319 AuthInput](../../mobile/src/components/auth/auth-input.tsx#L33) | — | `{ label, optionalLabel, icon, error, hint, hintRight, rightElement, style, onFocus, onBlur, editable = true, multiline = false, testID, ...rest }, ref` | `JSXElement` | [H04320 getBorderColor](../../mobile/src/components/auth/auth-input.tsx#L62)<br>[H04321 getIconColor](../../mobile/src/components/auth/auth-input.tsx#L73) | — | `testID` · `multiline` · `error` · `hint &#124;&#124; hintRight` · `hint` |
| [H04320 getBorderColor](../../mobile/src/components/auth/auth-input.tsx#L62) | [H04319 AuthInput](../../mobile/src/components/auth/auth-input.tsx#L33) | — | `MemberExpression` | — | — | `isInvalid` · `focused` |
| [H04321 getIconColor](../../mobile/src/components/auth/auth-input.tsx#L73) | [H04319 AuthInput](../../mobile/src/components/auth/auth-input.tsx#L33) | — | `MemberExpression` | — | — | `isInvalid` · `focused` |

## [mobile/src/components/auth/auth-screen-layout.tsx](../../mobile/src/components/auth/auth-screen-layout.tsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H04322 useIsCompact](../../mobile/src/components/auth/auth-screen-layout.tsx#L29) | [H04323 AuthScreenLayout](../../mobile/src/components/auth/auth-screen-layout.tsx#L47)<br>[H04332 HeroIllustration](../../mobile/src/components/auth/hero-illustration.tsx#L19) | — | `LogicalExpression` | — | — | — |
| [H04323 AuthScreenLayout](../../mobile/src/components/auth/auth-screen-layout.tsx#L47) | — | `{ children, contentContainerStyle, testID, }: AuthScreenLayoutProps` | `JSXElement` | [H04322 useIsCompact](../../mobile/src/components/auth/auth-screen-layout.tsx#L29) | — | `Platform.OS === 'ios'` · `isCompact` |

## [mobile/src/components/auth/auth-screen.tsx](../../mobile/src/components/auth/auth-screen.tsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H04324 AuthScreen](../../mobile/src/components/auth/auth-screen.tsx#L21) | — | `{ mode }: AuthScreenProps` | `JSXElement` | — | — | `mode === 'register'` |

## [mobile/src/components/auth/google-sign-in-button.tsx](../../mobile/src/components/auth/google-sign-in-button.tsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H04325 GoogleSignInButton](../../mobile/src/components/auth/google-sign-in-button.tsx#L25) | — | `{ disabled, onCredential, onBrowserCode, onError, onBusyChange }: GoogleSignInButtonProps` | `ArrowFunctionExpression` · `JSXElement` | [H05211 googleSignInAvailability](../../mobile/src/services/google-sign-in.ts#L20) | — | `attempt` · `busy` |
| [H04326 press](../../mobile/src/components/auth/google-sign-in-button.tsx#L51) | [E04604](../../mobile/src/components/auth/google-sign-in-button.tsx#L100) | — | — | [H05213 startGoogleBrowser](../../mobile/src/services/google-sign-in.ts#L60)<br>[H05214 requestGoogleIdToken](../../mobile/src/services/google-sign-in.ts#L77) | — | `disabled &#124;&#124; request.current &#124;&#124; !availability.available &#124;&#124; (attempt && code.length !== 8)` · `attempt` · `availability.mode === 'browser'` · `mounted.current` · `token && mounted.current` · `!mounted.current` · `error instanceof Error` · `attempt && error instanceof AuthError && error.status === 410` … |

## [mobile/src/components/auth/google-sign-in-button.web.tsx](../../mobile/src/components/auth/google-sign-in-button.web.tsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H04327 identity](../../mobile/src/components/auth/google-sign-in-button.web.tsx#L24) | [H04328 loadIdentity](../../mobile/src/components/auth/google-sign-in-button.web.tsx#L32) | — | `OptionalMemberExpression` | — | — | — |
| [H04328 loadIdentity](../../mobile/src/components/auth/google-sign-in-button.web.tsx#L32) | [H04330 GoogleSignInButton](../../mobile/src/components/auth/google-sign-in-button.web.tsx#L56) | — | `CallExpression` · `Identifier` | [H04327 identity](../../mobile/src/components/auth/google-sign-in-button.web.tsx#L24)<br>[H04329 fail](../../mobile/src/components/auth/google-sign-in-button.web.tsx#L39) | — | `existing` · `!scriptPromise` |
| [H04329 fail](../../mobile/src/components/auth/google-sign-in-button.web.tsx#L39) | [H04328 loadIdentity](../../mobile/src/components/auth/google-sign-in-button.web.tsx#L32) | — | — | — | — | — |
| [H04330 GoogleSignInButton](../../mobile/src/components/auth/google-sign-in-button.web.tsx#L56) | — | `{ disabled, onCredential, onError }: GoogleSignInButtonProps` | `ArrowFunctionExpression` · `JSXElement` | [H04328 loadIdentity](../../mobile/src/components/auth/google-sign-in-button.web.tsx#L32) | — | `disabled` · `!credential` · `error instanceof Error` · `!clientId` · `!active &#124;&#124; !element` · `active` |
| [H04331 callback](../../mobile/src/components/auth/google-sign-in-button.web.tsx#L76) | — | `{ credential }` | — | — | — | `active` |

## [mobile/src/components/auth/hero-illustration.tsx](../../mobile/src/components/auth/hero-illustration.tsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H04332 HeroIllustration](../../mobile/src/components/auth/hero-illustration.tsx#L19) | — | `{ compact: forceCompact }: { compact?: boolean }` | `JSXElement` | [H04322 useIsCompact](../../mobile/src/components/auth/auth-screen-layout.tsx#L29) | — | `compact` |

## [mobile/src/components/auth/inline-error.tsx](../../mobile/src/components/auth/inline-error.tsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H04333 InlineError](../../mobile/src/components/auth/inline-error.tsx#L23) | — | `{ message }: InlineErrorProps` | `NullLiteral` · `JSXElement` | — | — | `!message` |

## [mobile/src/components/auth/login-view.tsx](../../mobile/src/components/auth/login-view.tsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H04334 LoginView](../../mobile/src/components/auth/login-view.tsx#L52) | — | — | `JSXElement` | [H05267 resolveSafeRedirect](../../mobile/src/services/host-onboarding.ts#L799)<br>[H04973 useAuth](../../mobile/src/context/auth-context.tsx#L56)<br>[H04335 handleUpdate](../../mobile/src/components/auth/login-view.tsx#L89) | — | `user` · `Platform.OS === 'ios'` |
| [H04335 handleUpdate](../../mobile/src/components/auth/login-view.tsx#L89) | [H04334 LoginView](../../mobile/src/components/auth/login-view.tsx#L52) · [E04608](../../mobile/src/components/auth/login-view.tsx#L235) · [E04610](../../mobile/src/components/auth/login-view.tsx#L255) | `field: LoginFields, text: string` | — | — | — | — |
| [H04336 handleSubmit](../../mobile/src/components/auth/login-view.tsx#L102) | [E04611](../../mobile/src/components/auth/login-view.tsx#L263) · [E04612](../../mobile/src/components/auth/login-view.tsx#L269) | — | — | [H05054 validateLogin](../../mobile/src/services/auth.ts#L60) | — | `pendingRef.current &#124;&#124; busy &#124;&#124; loading &#124;&#124; googleProviderBusy` · `validationErrors.email` · `validationErrors.password` · `error` |
| [H04337 handleGoogleCredential](../../mobile/src/components/auth/login-view.tsx#L148) | [E04613](../../mobile/src/components/auth/login-view.tsx#L275) | `idToken: string` | — | — | — | `pendingRef.current &#124;&#124; loading` · `error instanceof Error` · `error` |

## [mobile/src/components/auth/password-input.tsx](../../mobile/src/components/auth/password-input.tsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H04338 PasswordInput](../../mobile/src/components/auth/password-input.tsx#L21) | — | `{ icon = …, label, editable = true, ...rest }, ref` | `JSXElement` | — | — | `visible` |
| [H04339 toggleVisibility](../../mobile/src/components/auth/password-input.tsx#L33) | [E04618](../../mobile/src/components/auth/password-input.tsx#L44) | — | — | — | — | `!editable` |

## [mobile/src/components/auth/primary-button.tsx](../../mobile/src/components/auth/primary-button.tsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H04340 PrimaryButton](../../mobile/src/components/auth/primary-button.tsx#L39) | — | `{ title, onPress, loading = false, disabled = false, icon, style, testID = …, accessibilityLabel, }: PrimaryButtonProps` | `JSXElement` | — | — | `loading` |

## [mobile/src/components/auth/register-view.tsx](../../mobile/src/components/auth/register-view.tsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H04341 RegisterView](../../mobile/src/components/auth/register-view.tsx#L48) | — | — | `JSXElement` | [H04973 useAuth](../../mobile/src/context/auth-context.tsx#L56)<br>[H04342 handleUpdate](../../mobile/src/components/auth/register-view.tsx#L85)<br>[H04343 handleSubmit](../../mobile/src/components/auth/register-view.tsx#L108) | — | `user` · `Platform.OS === 'ios'` · `otpSent` |
| [H04342 handleUpdate](../../mobile/src/components/auth/register-view.tsx#L85) | [H04341 RegisterView](../../mobile/src/components/auth/register-view.tsx#L48) · [E04622](../../mobile/src/components/auth/register-view.tsx#L235) · [E04624](../../mobile/src/components/auth/register-view.tsx#L252) · [E04626](../../mobile/src/components/auth/register-view.tsx#L272) · [E04628](../../mobile/src/components/auth/register-view.tsx#L289) | `field: Exclude<RegisterFields, …>, text: string` | — | — | — | `field === 'email'` · `field === 'password'` |
| [H04343 handleSubmit](../../mobile/src/components/auth/register-view.tsx#L108) | [H04341 RegisterView](../../mobile/src/components/auth/register-view.tsx#L48) · [E04629](../../mobile/src/components/auth/register-view.tsx#L297) · [E04631](../../mobile/src/components/auth/register-view.tsx#L318) · [E04632](../../mobile/src/components/auth/register-view.tsx#L320) · [E04633](../../mobile/src/components/auth/register-view.tsx#L329) | `resend = false` | — | [H05055 validateRegister](../../mobile/src/services/auth.ts#L78)<br>[H05080 sendRegistrationOtp](../../mobile/src/services/auth.ts#L475)<br>[H05081 verifyRegistrationOtp](../../mobile/src/services/auth.ts#L488) | — | `pendingRef.current &#124;&#124; busy &#124;&#124; loading` · `otpSent && !resend && !/^[0-9]{6}$/.test(otp)` · `firstInvalid` · `!otpSent &#124;&#124; resend` · `error` |
| [H04344 handleBack](../../mobile/src/components/auth/register-view.tsx#L160) | [E04621](../../mobile/src/components/auth/register-view.tsx#L199) · [E04634](../../mobile/src/components/auth/register-view.tsx#L343) | — | — | — | — | `router.canGoBack()` |

## [mobile/src/components/profile/password-form.tsx](../../mobile/src/components/profile/password-form.tsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H04856 PasswordForm](../../mobile/src/components/profile/password-form.tsx#L28) | — | `{ initialChange = false, onExit }: { initialChange?: boolean; onExit?: () => void }` | `JSXElement` | [H04973 useAuth](../../mobile/src/context/auth-context.tsx#L56)<br>[H04858 save](../../mobile/src/components/profile/password-form.tsx#L63)<br>[H04859 leave](../../mobile/src/components/profile/password-form.tsx#L93)<br>[H04857 update](../../mobile/src/components/profile/password-form.tsx#L49) | — | `initialChange` |
| [H04857 update](../../mobile/src/components/profile/password-form.tsx#L49) | [H04856 PasswordForm](../../mobile/src/components/profile/password-form.tsx#L28) · [E05795](../../mobile/src/components/profile/password-form.tsx#L118) · [E05796](../../mobile/src/components/profile/password-form.tsx#L119) · [E05797](../../mobile/src/components/profile/password-form.tsx#L120) | `key: keyof PasswordValues, value: string` | — | — | — | — |
| [H04858 save](../../mobile/src/components/profile/password-form.tsx#L63) | [H04856 PasswordForm](../../mobile/src/components/profile/password-form.tsx#L28) · [E05793](../../mobile/src/components/profile/password-form.tsx#L108) | — | — | [H05057 validatePasswordChange](../../mobile/src/services/auth.ts#L116) | — | `lock.current` · `Object.keys(validation).length` · `initialChange` · `err instanceof AuthError` · `err instanceof Error` · `err` |
| [H04859 leave](../../mobile/src/components/profile/password-form.tsx#L93) | [H04856 PasswordForm](../../mobile/src/components/profile/password-form.tsx#L28) · [E05794](../../mobile/src/components/profile/password-form.tsx#L110) | — | — | — | — | `lock.current` · `catch` |

## [mobile/src/components/profile/phone-otp-dialog.tsx](../../mobile/src/components/profile/phone-otp-dialog.tsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H04860 PhoneOtpDialog](../../mobile/src/components/profile/phone-otp-dialog.tsx#L30) | — | `{challenge,onCancel,onVerified}:{challenge:PhoneChallenge;onCancel():void;onVerified():Promise<void>}` | `ArrowFunctionExpression` · `JSXElement` | [H04973 useAuth](../../mobile/src/context/auth-context.tsx#L56)<br>[H04971 useReducedMotionPreference](../../mobile/src/constants/motion.ts#L134)<br>[H05799 subscribeUiClock](../../mobile/src/services/ui-clock.ts#L27)<br>[H05800 stopUiClock](../../mobile/src/services/ui-clock.ts#L37)<br>[H04862 resend](../../mobile/src/components/profile/phone-otp-dialog.tsx#L58)<br>[H04861 submit](../../mobile/src/components/profile/phone-otp-dialog.tsx#L44) | — | `reduce` · `Platform.OS==='ios'` · `verified` · `expired` · `retry>0` |
| [H04861 submit](../../mobile/src/components/profile/phone-otp-dialog.tsx#L44) | [H04860 PhoneOtpDialog](../../mobile/src/components/profile/phone-otp-dialog.tsx#L30) · [E05801](../../mobile/src/components/profile/phone-otp-dialog.tsx#L71) | — | — | — | — | `lock.current` · `!verified&&!/^\d{6}$/.test(code)` · `!verified` · `e instanceof Error` · `message.includes('xác minh OTP')` · `e` |
| [H04862 resend](../../mobile/src/components/profile/phone-otp-dialog.tsx#L58) | [H04860 PhoneOtpDialog](../../mobile/src/components/profile/phone-otp-dialog.tsx#L30) · [E05800](../../mobile/src/components/profile/phone-otp-dialog.tsx#L70) | — | — | — | — | `lock.current&#124;&#124;retry>0` · `e instanceof Error` · `e` |

## [mobile/src/components/profile/private-profile-gate.tsx](../../mobile/src/components/profile/private-profile-gate.tsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H04863 PrivateProfileGate](../../mobile/src/components/profile/private-profile-gate.tsx#L24) | — | `{ title, children }: { title: string; children: ReactNode }` | `Identifier` · `JSXElement` | [H04973 useAuth](../../mobile/src/context/auth-context.tsx#L56) | — | `user` · `loading` · `sessionError` |

## [mobile/src/components/profile/profile-ui.tsx](../../mobile/src/components/profile/profile-ui.tsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H04864 UserAvatar](../../mobile/src/components/profile/profile-ui.tsx#L28) | — | `{ name, uri, size = 72 }: { name?: string; uri?: string; size?: number }` | `JSXElement` | — | — | `uri && uri !== failed` |
| [H04865 ProfileHeader](../../mobile/src/components/profile/profile-ui.tsx#L39) | — | `{ title, showBack = true }: { title: string; showBack?: boolean }` | `JSXElement` | — | — | — |
| [H04866 back](../../mobile/src/components/profile/profile-ui.tsx#L45) | [E05805](../../mobile/src/components/profile/profile-ui.tsx#L46) | — | — | — | — | `router.canGoBack()` |
| [H04867 ProfilePage](../../mobile/src/components/profile/profile-ui.tsx#L53) | — | `{ title, children, footer, rootTab = false, showBack = !rootTab }: { title: string; children: ReactNode; footer?: ReactNode; rootTab?: boolean; sh` | `JSXElement` | — | — | `rootTab` · `Platform.OS === 'ios'` |
| [H04868 ProfileMenuRow](../../mobile/src/components/profile/profile-ui.tsx#L64) | — | `{ icon, title, subtitle, onPress, danger, disabled }: { icon: ComponentProps<typeof Feather>[…]; title: string; subtitle?: string; onPress(): void` | `JSXElement` | — | — | `danger` |
| [H04869 ConfirmDialog](../../mobile/src/components/profile/profile-ui.tsx#L77) | — | `{ title, description, confirmLabel, cancelLabel = …, busy, onCancel, onConfirm }: { title: string; description: string; confirmLabel: string; canc` | `JSXElement` | [H04971 useReducedMotionPreference](../../mobile/src/constants/motion.ts#L134) | — | `reduceMotion` |
| [H04870 ProfileSkeleton](../../mobile/src/components/profile/profile-ui.tsx#L87) | — | — | `JSXElement` | — | — | — |

## [mobile/src/context/auth-context.tsx](../../mobile/src/context/auth-context.tsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H04972 AuthProvider](../../mobile/src/context/auth-context.tsx#L35) | — | `{ children }: PropsWithChildren` | `MemberExpression` · `JSXElement` | — | — | — |
| [H04973 useAuth](../../mobile/src/context/auth-context.tsx#L56) | [H03845 ProfileScreen](../../mobile/src/app/%28main%29/account.tsx#L36)<br>[H03851 CommunityFeedScreen](../../mobile/src/app/%28main%29/community.tsx#L92)<br>[H03895 ServicesTabScreen](../../mobile/src/app/%28main%29/services.tsx#L54)<br>[H03902 AppBootstrapShell](../../mobile/src/app/_layout.tsx#L44)<br>[H03905 EditProfileScreen](../../mobile/src/app/account/edit.tsx#L28)<br>[H03906 EditProfileForm](../../mobile/src/app/account/edit.tsx#L39)<br>[H03911 SecurityScreen](../../mobile/src/app/account/security.tsx#L16)<br>[H03912 BecomeHostScreen](../../mobile/src/app/become-host.tsx#L77)<br>[H03933 TenantBillsScreen](../../mobile/src/app/bills/index.tsx#L51)<br>[H03938 CommunityPostDetailScreen](../../mobile/src/app/community/%5BpostId%5D.tsx#L72)<br>[H03949 CreateCommunityPostScreen](../../mobile/src/app/community/create.tsx#L91)<br>[H03969 MyCommunityPostsScreen](../../mobile/src/app/community/mine.tsx#L88)<br>[H03976 FavoritesScreen](../../mobile/src/app/favorites.tsx#L60)<br>[H04011 ContractCreateRoute](../../mobile/src/app/host/contract-create.tsx#L82) … | — | `Identifier` | — | — | `!context` · `Error` |

## [mobile/src/services/auth.ts](../../mobile/src/services/auth.ts)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H05053 constructor](../../mobile/src/services/auth.ts#L45) | — | `message: string, public readonly code: … &#124; … &#124; … &#124; … &#124; … &#124; … &#124; … &#124; … &#124; …, public readonly status = 0, public readonly fields: AuthFieldErrors = {}` | — | — | — | — |
| [H05054 validateLogin](../../mobile/src/services/auth.ts#L60) | [H04336 handleSubmit](../../mobile/src/components/auth/login-view.tsx#L102)<br>[H05055 validateRegister](../../mobile/src/services/auth.ts#L78)<br>[H05079 login](../../mobile/src/services/auth.ts#L463) | `values: LoginValues` | `Identifier` | — | — | `!identifier` · `!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier) && !/^(?:0&#124;\+84)[35789]\d{8}$/.test(identifier)` · `!values.password.trim()` · `values.password.length < 6` |
| [H05055 validateRegister](../../mobile/src/services/auth.ts#L78) | [H04343 handleSubmit](../../mobile/src/components/auth/register-view.tsx#L108)<br>[H05082 register](../../mobile/src/services/auth.ts#L499) | `values: RegisterValues` | `Identifier` | [H05054 validateLogin](../../mobile/src/services/auth.ts#L60) | — | `!values.email.trim()` · `!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())` · `!values.fullName.trim()` · `!values.confirmPassword` · `values.confirmPassword !== values.password` |
| [H05056 validateProfile](../../mobile/src/services/auth.ts#L99) | [H03909 save](../../mobile/src/app/account/edit.tsx#L106)<br>[H05074 updateProfile](../../mobile/src/services/auth.ts#L394) | `values: ProfileValues` | `Identifier` | — | — | `!values.fullName.trim()` · `values.fullName.trim().length > 100` · `values.phoneNumber && !/^(?:0&#124;\+84)[35789]\d{8}$/.test(values.phoneNumber.trim())` · `(values.organization?.trim().length &#124;&#124; 0) > 255` · `(values.preferredArea?.trim().length &#124;&#124; 0) > 255` · `biểu thức tại dòng 65` |
| [H05057 validatePasswordChange](../../mobile/src/services/auth.ts#L116) | [H04858 save](../../mobile/src/components/profile/password-form.tsx#L63)<br>[H05075 changePassword](../../mobile/src/services/auth.ts#L411) | `values: PasswordValues, initialChange = false` | `Identifier` | — | — | `!values.oldPassword.trim()` · `!values.newPassword.trim() &#124;&#124; values.newPassword.length < 6` · `values.newPassword === values.oldPassword` · `initialChange && !/^(?=.*\p{Lu})(?=.*\p{Ll})(?=.*\p{Nd}).{8,}$/su.test(values.newPassword)` · `values.newPassword !== values.confirmNewPassword` |
| [H05058 tokenStore.get](../../mobile/src/services/auth.ts#L144) | [H03846 syncOnboarding](../../mobile/src/app/%28main%29/account.tsx#L66)<br>[H03849 logout](../../mobile/src/app/%28main%29/account.tsx#L138)<br>[H03851 CommunityFeedScreen](../../mobile/src/app/%28main%29/community.tsx#L92)<br>[H03861 handleConfirmDelete](../../mobile/src/app/%28main%29/community.tsx#L367)<br>[H03862 handleSubmitReport](../../mobile/src/app/%28main%29/community.tsx#L397)<br>[H03902 AppBootstrapShell](../../mobile/src/app/_layout.tsx#L44)<br>[H03914 bootstrap](../../mobile/src/app/become-host.tsx#L173)<br>[H03922 handleFinalSubmit](../../mobile/src/app/become-host.tsx#L572)<br>[H03927 fetchDetail](../../mobile/src/app/bills/%5BbillId%5D.tsx#L121)<br>[H03932 handleSubmitConfirmation](../../mobile/src/app/bills/%5BbillId%5D.tsx#L244)<br>[H03933 TenantBillsScreen](../../mobile/src/app/bills/index.tsx#L51)<br>[H03940 load](../../mobile/src/app/community/%5BpostId%5D.tsx#L158)<br>[H03944 handleConfirmDelete](../../mobile/src/app/community/%5BpostId%5D.tsx#L245)<br>[H03945 handleSubmitReport](../../mobile/src/app/community/%5BpostId%5D.tsx#L274) … | — | `ConditionalExpression` | — | — | `Platform.OS === 'web'` |
| [H05059 tokenStore.set](../../mobile/src/services/auth.ts#L150) | — | `token` | — | — | — | `Platform.OS === 'web'` |
| [H05060 tokenStore.clear](../../mobile/src/services/auth.ts#L158) | — | — | — | — | — | `Platform.OS === 'web'` |
| [H05061 record](../../mobile/src/services/auth.ts#L170) | [H05063 parseUser](../../mobile/src/services/auth.ts#L187)<br>[H05068 request](../../mobile/src/services/auth.ts#L292)<br>[H05070 parseSession](../../mobile/src/services/auth.ts#L347)<br>[H05072 sendPhoneOtp](../../mobile/src/services/auth.ts#L371)<br>[H05073 verifyPhoneOtp](../../mobile/src/services/auth.ts#L383)<br>[H05077 startGoogleBrowser](../../mobile/src/services/auth.ts#L438)<br>[H05080 sendRegistrationOtp](../../mobile/src/services/auth.ts#L475)<br>[H05081 verifyRegistrationOtp](../../mobile/src/services/auth.ts#L488) | `value: unknown` | `LogicalExpression` | — | — | — |
| [H05062 invalidResponse](../../mobile/src/services/auth.ts#L178) | [H05063 parseUser](../../mobile/src/services/auth.ts#L187)<br>[H05068 request](../../mobile/src/services/auth.ts#L292)<br>[H05070 parseSession](../../mobile/src/services/auth.ts#L347)<br>[H05072 sendPhoneOtp](../../mobile/src/services/auth.ts#L371)<br>[H05073 verifyPhoneOtp](../../mobile/src/services/auth.ts#L383)<br>[H05075 changePassword](../../mobile/src/services/auth.ts#L411)<br>[H05077 startGoogleBrowser](../../mobile/src/services/auth.ts#L438)<br>[H05080 sendRegistrationOtp](../../mobile/src/services/auth.ts#L475)<br>[H05081 verifyRegistrationOtp](../../mobile/src/services/auth.ts#L488)<br>[H05084 logout](../../mobile/src/services/auth.ts#L521) | — | `NewExpression` | — | — | — |
| [H05063 parseUser](../../mobile/src/services/auth.ts#L187) | [H05070 parseSession](../../mobile/src/services/auth.ts#L347)<br>[H05074 updateProfile](../../mobile/src/services/auth.ts#L394)<br>[H05083 me](../../mobile/src/services/auth.ts#L513) | `value: unknown` | `ObjectExpression` | [H05061 record](../../mobile/src/services/auth.ts#L170)<br>[H05062 invalidResponse](../../mobile/src/services/auth.ts#L178) | — | `biểu thức tại dòng 105` · `typeof value.phoneNumber === 'string'` · `typeof value.googleAccount === 'boolean'` · `typeof value.passwordChangeRequired === 'boolean'` · `typeof value.phoneVerifiedAt === 'string'` · `typeof value.organization === 'string'` · `typeof value.preferredArea === 'string'` · `typeof value.avatar === 'string'` … |
| [H05064 apiBase](../../mobile/src/services/auth.ts#L215) | [H05068 request](../../mobile/src/services/auth.ts#L292) | — | `CallExpression` | — | — | `!value` · `biểu thức tại dòng 130` · `AuthError` · `Error` · `catch` |
| [H05065 googleBrowserOrigin](../../mobile/src/services/auth.ts#L239) | [H05066 googleBrowserBase](../../mobile/src/services/auth.ts#L254)<br>[H05211 googleSignInAvailability](../../mobile/src/services/google-sign-in.ts#L20)<br>[H05213 startGoogleBrowser](../../mobile/src/services/google-sign-in.ts#L60) | — | `ConditionalExpression` | — | — | `base && /^https:\/\/[a-z0-9.-]+(?::[0-9]{1,5})?$/i.test(base)` |
| [H05066 googleBrowserBase](../../mobile/src/services/auth.ts#L254) | [H05077 startGoogleBrowser](../../mobile/src/services/auth.ts#L438)<br>[H05078 redeemGoogleBrowser](../../mobile/src/services/auth.ts#L452) | — | `Identifier` | [H05065 googleBrowserOrigin](../../mobile/src/services/auth.ts#L239) | — | `!base` · `AuthError` |
| [H05067 createAuthApi](../../mobile/src/services/auth.ts#L281) | — | `fetcher: typeof fetch = (...args) => fetch(...args), timeoutMs = 15000` | `ObjectExpression` | — | — | — |
| [H05068 request](../../mobile/src/services/auth.ts#L292) | [H05072 sendPhoneOtp](../../mobile/src/services/auth.ts#L371)<br>[H05073 verifyPhoneOtp](../../mobile/src/services/auth.ts#L383)<br>[H05074 updateProfile](../../mobile/src/services/auth.ts#L394)<br>[H05075 changePassword](../../mobile/src/services/auth.ts#L411)<br>[H05076 googleLogin](../../mobile/src/services/auth.ts#L424)<br>[H05077 startGoogleBrowser](../../mobile/src/services/auth.ts#L438)<br>[H05078 redeemGoogleBrowser](../../mobile/src/services/auth.ts#L452)<br>[H05079 login](../../mobile/src/services/auth.ts#L463)<br>[H05080 sendRegistrationOtp](../../mobile/src/services/auth.ts#L475)<br>[H05081 verifyRegistrationOtp](../../mobile/src/services/auth.ts#L488)<br>[H05082 register](../../mobile/src/services/auth.ts#L499)<br>[H05083 me](../../mobile/src/services/auth.ts#L513)<br>[H05084 logout](../../mobile/src/services/auth.ts#L521) | `path: string, method: string, body?: unknown, token?: string, signal?: AbortSignal, origin?: string` | `MemberExpression` | [H05064 apiBase](../../mobile/src/services/auth.ts#L215)<br>[H05069 abort](../../mobile/src/services/auth.ts#L301)<br>[H05061 record](../../mobile/src/services/auth.ts#L170)<br>[H05062 invalidResponse](../../mobile/src/services/auth.ts#L178) | — | `signal?.aborted` · `controller.signal.aborted` · `origin` · `body` · `token` · `!response.ok &#124;&#124; (record(result) && result.success === false)` · `record(result) && record(result.data)` · `typeof message === 'string'` … |
| [H05069 abort](../../mobile/src/services/auth.ts#L301) | [H05068 request](../../mobile/src/services/auth.ts#L292) | — | `CallExpression` | — | — | — |
| [H05070 parseSession](../../mobile/src/services/auth.ts#L347) | [H05076 googleLogin](../../mobile/src/services/auth.ts#L424)<br>[H05078 redeemGoogleBrowser](../../mobile/src/services/auth.ts#L452)<br>[H05079 login](../../mobile/src/services/auth.ts#L463)<br>[H05082 register](../../mobile/src/services/auth.ts#L499) | `data: unknown` | `ObjectExpression` | [H05063 parseUser](../../mobile/src/services/auth.ts#L187)<br>[H05061 record](../../mobile/src/services/auth.ts#L170)<br>[H05062 invalidResponse](../../mobile/src/services/auth.ts#L178) | — | `biểu thức tại dòng 215` · `invalidResponse` |
| [H05071 validate](../../mobile/src/services/auth.ts#L359) | [H05074 updateProfile](../../mobile/src/services/auth.ts#L394)<br>[H05075 changePassword](../../mobile/src/services/auth.ts#L411)<br>[H05079 login](../../mobile/src/services/auth.ts#L463)<br>[H05082 register](../../mobile/src/services/auth.ts#L499) | `errors: AuthFieldErrors` | — | — | — | `Object.keys(errors).length` · `AuthError` |
| [H05072 sendPhoneOtp](../../mobile/src/services/auth.ts#L371) | — | `phone, token, signal` | `ObjectExpression` | [H05068 request](../../mobile/src/services/auth.ts#L292)<br>[H05061 record](../../mobile/src/services/auth.ts#L170)<br>[H05062 invalidResponse](../../mobile/src/services/auth.ts#L178) | — | `biểu thức tại dòng 224` · `invalidResponse` |
| [H05073 verifyPhoneOtp](../../mobile/src/services/auth.ts#L383) | — | `phone, code, token, signal` | — | [H05068 request](../../mobile/src/services/auth.ts#L292)<br>[H05061 record](../../mobile/src/services/auth.ts#L170)<br>[H05062 invalidResponse](../../mobile/src/services/auth.ts#L178) | — | `!record(data)&#124;&#124;data.verified!==true` · `invalidResponse` |
| [H05074 updateProfile](../../mobile/src/services/auth.ts#L394) | — | `values, token, signal` | `CallExpression` | [H05071 validate](../../mobile/src/services/auth.ts#L359)<br>[H05056 validateProfile](../../mobile/src/services/auth.ts#L99)<br>[H05063 parseUser](../../mobile/src/services/auth.ts#L187)<br>[H05068 request](../../mobile/src/services/auth.ts#L292) | — | `values.phoneNumber != null` · `values.organization != null` · `values.preferredArea != null` · `values.avatar != null` |
| [H05075 changePassword](../../mobile/src/services/auth.ts#L411) | — | `values, token, signal` | — | [H05071 validate](../../mobile/src/services/auth.ts#L359)<br>[H05057 validatePasswordChange](../../mobile/src/services/auth.ts#L116)<br>[H05068 request](../../mobile/src/services/auth.ts#L292)<br>[H05062 invalidResponse](../../mobile/src/services/auth.ts#L178) | — | `data !== null` · `invalidResponse` |
| [H05076 googleLogin](../../mobile/src/services/auth.ts#L424) | — | `idToken, signal` | `CallExpression` | [H05070 parseSession](../../mobile/src/services/auth.ts#L347)<br>[H05068 request](../../mobile/src/services/auth.ts#L292) | — | `typeof idToken !== 'string' &#124;&#124; !idToken.trim() &#124;&#124; idToken.length > 8192 &#124;&#124; /\s/.test(idToken)` · `AuthError` |
| [H05077 startGoogleBrowser](../../mobile/src/services/auth.ts#L438) | [H05213 startGoogleBrowser](../../mobile/src/services/google-sign-in.ts#L60) | `signal` | `ObjectExpression` | [H05068 request](../../mobile/src/services/auth.ts#L292)<br>[H05066 googleBrowserBase](../../mobile/src/services/auth.ts#L254)<br>[H05061 record](../../mobile/src/services/auth.ts#L170)<br>[H05062 invalidResponse](../../mobile/src/services/auth.ts#L178) | — | `biểu thức tại dòng 254` · `invalidResponse` |
| [H05078 redeemGoogleBrowser](../../mobile/src/services/auth.ts#L452) | — | `attempt, code, signal` | `CallExpression` | [H05070 parseSession](../../mobile/src/services/auth.ts#L347)<br>[H05068 request](../../mobile/src/services/auth.ts#L292)<br>[H05066 googleBrowserBase](../../mobile/src/services/auth.ts#L254) | — | `!/^[0-9]{8}$/.test(code)` · `AuthError` |
| [H05079 login](../../mobile/src/services/auth.ts#L463) | — | `values, signal` | `CallExpression` | [H05071 validate](../../mobile/src/services/auth.ts#L359)<br>[H05054 validateLogin](../../mobile/src/services/auth.ts#L60)<br>[H05070 parseSession](../../mobile/src/services/auth.ts#L347)<br>[H05068 request](../../mobile/src/services/auth.ts#L292) | — | — |
| [H05080 sendRegistrationOtp](../../mobile/src/services/auth.ts#L475) | [H04343 handleSubmit](../../mobile/src/components/auth/register-view.tsx#L108) | `email, signal` | — | [H05068 request](../../mobile/src/services/auth.ts#L292)<br>[H05061 record](../../mobile/src/services/auth.ts#L170)<br>[H05062 invalidResponse](../../mobile/src/services/auth.ts#L178) | — | `!record(data) &#124;&#124; !Number.isInteger(data.expiresInSeconds)` · `invalidResponse` |
| [H05081 verifyRegistrationOtp](../../mobile/src/services/auth.ts#L488) | [H04343 handleSubmit](../../mobile/src/components/auth/register-view.tsx#L108) | `email, code, signal` | `MemberExpression` | [H05068 request](../../mobile/src/services/auth.ts#L292)<br>[H05061 record](../../mobile/src/services/auth.ts#L170)<br>[H05062 invalidResponse](../../mobile/src/services/auth.ts#L178) | — | `!record(data) &#124;&#124; typeof data.verificationToken !== 'string' &#124;&#124; !data.verificationToken.trim()` · `invalidResponse` |
| [H05082 register](../../mobile/src/services/auth.ts#L499) | — | `values, signal` | `CallExpression` | [H05071 validate](../../mobile/src/services/auth.ts#L359)<br>[H05055 validateRegister](../../mobile/src/services/auth.ts#L78)<br>[H05070 parseSession](../../mobile/src/services/auth.ts#L347)<br>[H05068 request](../../mobile/src/services/auth.ts#L292) | — | — |
| [H05083 me](../../mobile/src/services/auth.ts#L513) | — | `token, signal` | `CallExpression` | [H05063 parseUser](../../mobile/src/services/auth.ts#L187)<br>[H05068 request](../../mobile/src/services/auth.ts#L292) | `A00022` | — |
| [H05084 logout](../../mobile/src/services/auth.ts#L521) | — | `token, signal` | — | [H05068 request](../../mobile/src/services/auth.ts#L292)<br>[H05062 invalidResponse](../../mobile/src/services/auth.ts#L178) | — | `data !== null` · `invalidResponse` |
| [H05085 asAuthError](../../mobile/src/services/auth.ts#L537) | [H05091 submit](../../mobile/src/services/auth.ts#L620) | `error: unknown` | `ConditionalExpression` | — | — | `error instanceof AuthError` |
| [H05086 constructor](../../mobile/src/services/auth.ts#L555) | — | `private api: AuthApi = authApi, private store: TokenStore = tokenStore` | — | — | — | — |
| [H05087 update](../../mobile/src/services/auth.ts#L565) | — | `next: Partial<AuthSnapshot>` | — | — | — | — |
| [H05088 storage](../../mobile/src/services/auth.ts#L573) | — | `operation: () => Promise<T>` | `Identifier` | — | — | — |
| [H05089 begin](../../mobile/src/services/auth.ts#L579) | — | — | `ObjectExpression` | — | — | — |
| [H05090 current](../../mobile/src/services/auth.ts#L588) | — | `id: number` | `LogicalExpression` | — | — | — |
| [H05091 submit](../../mobile/src/services/auth.ts#L620) | — | `action: (signal: AbortSignal, id: number) => Promise<void>` | — | [H05085 asAuthError](../../mobile/src/services/auth.ts#L537) | — | `this.submitting` · `!this.active` · `failure.status === 401 && this.current(id) && this.state.user` · `this.current(id)` · `AuthError` · `error` · `throw` |
| [H05092 authenticate](../../mobile/src/services/auth.ts#L646) | — | `action: (signal: AbortSignal) => Promise<AuthSessionResponse>` | `CallExpression` | — | — | `!this.current(id)` · `this.current(id)` · `AuthError` · `catch` |

## [mobile/tests/auth.test.ts](../../mobile/tests/auth.test.ts)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H05836 load](../../mobile/tests/auth.test.ts#L27) | [H05840 fixture](../../mobile/tests/auth.test.ts#L69) | `platform = …, secureStore: Record<string, unknown> = {}` | `ObjectExpression` | — | — | — |
| [H05837 require](../../mobile/tests/auth.test.ts#L36) | — | `name: string` | `ConditionalExpression` | — | — | `name === 'react-native'` |
| [H05838 deferred](../../mobile/tests/auth.test.ts#L60) | — | — | `ObjectExpression` | — | — | — |
| [H05839 tick](../../mobile/tests/auth.test.ts#L67) | — | — | `NewExpression` | — | — | — |
| [H05840 fixture](../../mobile/tests/auth.test.ts#L69) | — | — | `ObjectExpression` | [H05836 load](../../mobile/tests/auth.test.ts#L27) | — | — |
| [H05841 store.get](../../mobile/tests/auth.test.ts#L72) | — | — | `Identifier` | — | — | — |
| [H05842 store.set](../../mobile/tests/auth.test.ts#L72) | — | `value` | — | — | — | — |
| [H05843 store.clear](../../mobile/tests/auth.test.ts#L72) | — | — | — | — | — | — |
| [H05844 api.sendPhoneOtp](../../mobile/tests/auth.test.ts#L79) | — | `phone` | `ObjectExpression` | — | — | — |
| [H05845 api.verifyPhoneOtp](../../mobile/tests/auth.test.ts#L79) | — | — | — | — | — | — |
| [H05846 api.login](../../mobile/tests/auth.test.ts#L84) | — | — | `ObjectExpression` | — | — | — |
| [H05847 api.googleLogin](../../mobile/tests/auth.test.ts#L89) | — | — | `ObjectExpression` | — | — | — |
| [H05848 api.startGoogleBrowser](../../mobile/tests/auth.test.ts#L94) | — | — | `ObjectExpression` | — | — | — |
| [H05849 api.redeemGoogleBrowser](../../mobile/tests/auth.test.ts#L99) | — | — | `ObjectExpression` | — | — | — |
| [H05850 api.sendRegistrationOtp](../../mobile/tests/auth.test.ts#L101) | — | — | — | — | — | — |
| [H05851 api.verifyRegistrationOtp](../../mobile/tests/auth.test.ts#L101) | — | — | `StringLiteral` | — | — | — |
| [H05852 api.register](../../mobile/tests/auth.test.ts#L106) | — | — | `ObjectExpression` | — | — | — |
| [H05853 api.me](../../mobile/tests/auth.test.ts#L111) | — | — | `Identifier` | — | — | — |
| [H05854 api.logout](../../mobile/tests/auth.test.ts#L111) | — | — | — | — | — | — |
| [H05855 api.updateProfile](../../mobile/tests/auth.test.ts#L117) | — | `values` | `ObjectExpression` | — | — | — |
| [H05856 api.changePassword](../../mobile/tests/auth.test.ts#L117) | — | — | — | — | — | — |
| [H05857 token](../../mobile/tests/auth.test.ts#L120) | — | — | `Identifier` | — | — | — |
| [H05858 response](../../mobile/tests/auth.test.ts#L126) | — | `data: unknown, status = 200` | `NewExpression` | — | — | — |
| [H05859 waiting](../../mobile/tests/auth.test.ts#L242) | — | `_url, options` | `NewExpression` | — | — | — |
| [H05860 getItemAsync](../../mobile/tests/auth.test.ts#L276) | — | — | — | — | — | `Error` |
| [H05861 getItemAsync](../../mobile/tests/auth.test.ts#L429) | — | `...args: unknown[]` | `StringLiteral` | — | — | — |
| [H05862 setItemAsync](../../mobile/tests/auth.test.ts#L434) | — | `...args: unknown[]` | — | — | — | — |
| [H05863 deleteItemAsync](../../mobile/tests/auth.test.ts#L439) | — | `...args: unknown[]` | — | — | — | — |

## [scraper-python/auth.py](../../scraper-python/auth.py)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H05996 load_state](../../scraper-python/auth.py#L23) | — | `path` | `value` | — | — | — |
| [H05997 signed_in](../../scraper-python/auth.py#L37) | — | `page` · `context` | `value` | — | — | — |
| [H05998 save_state](../../scraper-python/auth.py#L48) | — | `context` · `path` | — | — | — | — |
| [H05999 interactive_login](../../scraper-python/auth.py#L63) | — | `path` | — | — | — | — |
| [H06000 start_login](../../scraper-python/auth.py#L115) | — | `path` | `value` | — | — | — |
| [H06001 cancel_login](../../scraper-python/auth.py#L129) | — | — | `value` | — | — | — |
| [H06002 login_pending](../../scraper-python/auth.py#L144) | — | — | `value` | — | — | — |
| [H06003 wait_for_login](../../scraper-python/auth.py#L77) | — | — | — | — | — | — |

## [src/main/java/org/hlrcs/configuration/SecurityConfig.java](../../src/main/java/org/hlrcs/configuration/SecurityConfig.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H06063 SecurityConfig.SecurityConfig](../../src/main/java/org/hlrcs/configuration/SecurityConfig.java#L61) | — | `jwtAuthenticationFilter · JwtAuthenticationFilter` · `jwtAuthenticationEntryPoint · JwtAuthenticationEntryPoint` · `customAccessDeniedHandler · CustomAccessDeniedHandler` · `customUserDetailsService · CustomUserDetailsService` | — | — | — | — |
| [H06064 SecurityConfig.passwordEncoder](../../src/main/java/org/hlrcs/configuration/SecurityConfig.java#L76) | [H06065 SecurityConfig.authenticationProvider](../../src/main/java/org/hlrcs/configuration/SecurityConfig.java#L86) | — | `PasswordEncoder` | — | — | — |
| [H06065 SecurityConfig.authenticationProvider](../../src/main/java/org/hlrcs/configuration/SecurityConfig.java#L86) | [H06069 SecurityConfig.securityFilterChain](../../src/main/java/org/hlrcs/configuration/SecurityConfig.java#L159) | — | `DaoAuthenticationProvider` | [H06064 SecurityConfig.passwordEncoder](../../src/main/java/org/hlrcs/configuration/SecurityConfig.java#L76) | — | — |
| [H06066 SecurityConfig.authenticationManager](../../src/main/java/org/hlrcs/configuration/SecurityConfig.java#L98) | — | `authConfig · AuthenticationConfiguration` | `AuthenticationManager` | — | — | — |
| [H06067 SecurityConfig.corsConfigurationSource](../../src/main/java/org/hlrcs/configuration/SecurityConfig.java#L108) | [H06069 SecurityConfig.securityFilterChain](../../src/main/java/org/hlrcs/configuration/SecurityConfig.java#L159) | — | `CorsConfigurationSource` | [H06068 SecurityConfig.addHttpsOrigin](../../src/main/java/org/hlrcs/configuration/SecurityConfig.java#L140) | — | — |
| [H06068 SecurityConfig.addHttpsOrigin](../../src/main/java/org/hlrcs/configuration/SecurityConfig.java#L140) | [H06067 SecurityConfig.corsConfigurationSource](../../src/main/java/org/hlrcs/configuration/SecurityConfig.java#L108) | `allowedOrigins · List<String>` · `configuredUrl · String` | `void` | — | — | `(configuredUrl == null &#124;&#124; configuredUrl.isBlank()) → trả về sớm` |
| [H06069 SecurityConfig.securityFilterChain](../../src/main/java/org/hlrcs/configuration/SecurityConfig.java#L159) | — | `http · HttpSecurity` | `SecurityFilterChain` | [H06067 SecurityConfig.corsConfigurationSource](../../src/main/java/org/hlrcs/configuration/SecurityConfig.java#L108)<br>[H06065 SecurityConfig.authenticationProvider](../../src/main/java/org/hlrcs/configuration/SecurityConfig.java#L86) | — | — |

## [src/main/java/org/hlrcs/controller/AuthController.java](../../src/main/java/org/hlrcs/controller/AuthController.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H06091 AuthController.AuthController](../../src/main/java/org/hlrcs/controller/AuthController.java#L40) | — | `authService · AuthService` · `registrationOtp · RegistrationOtpService` | — | — | — | — |
| [H06092 AuthController.sendRegistrationOtp](../../src/main/java/org/hlrcs/controller/AuthController.java#L54) | — | `request · RegistrationOtpRequest.Send @Valid @RequestBody` | `ApiResponse<RegistrationOtpService.Sent>` | [H08560 RegistrationOtpService.send](../../src/main/java/org/hlrcs/service/RegistrationOtpService.java#L66) | `A00016` | — |
| [H06093 AuthController.verifyRegistrationOtp](../../src/main/java/org/hlrcs/controller/AuthController.java#L68) | — | `request · RegistrationOtpRequest.Verify @Valid @RequestBody` | `ApiResponse<RegistrationOtpService.Verification>` | [H08561 RegistrationOtpService.verify](../../src/main/java/org/hlrcs/service/RegistrationOtpService.java#L116) | `A00017` | — |
| [H06094 AuthController.register](../../src/main/java/org/hlrcs/controller/AuthController.java#L82) | — | `request · RegisterRequest @Valid @RequestBody` | `ResponseEntity<ApiResponse<AuthResponse>>` | [H07522 AuthService.register](../../src/main/java/org/hlrcs/service/AuthService.java#L32) | `A00018` | — |
| [H06095 AuthController.login](../../src/main/java/org/hlrcs/controller/AuthController.java#L99) | — | `request · LoginRequest @Valid @RequestBody` | `ResponseEntity<ApiResponse<AuthResponse>>` | [H07523 AuthService.login](../../src/main/java/org/hlrcs/service/AuthService.java#L40) | `A00019` | — |
| [H06096 AuthController.googleLogin](../../src/main/java/org/hlrcs/controller/AuthController.java#L114) | — | `request · GoogleLoginRequest @Valid @RequestBody` | `ResponseEntity<ApiResponse<AuthResponse>>` | [H07524 AuthService.loginWithGoogle](../../src/main/java/org/hlrcs/service/AuthService.java#L48) | `A00020` | — |
| [H06097 AuthController.logout](../../src/main/java/org/hlrcs/controller/AuthController.java#L129) | — | `request · HttpServletRequest` · `response · HttpServletResponse` | `ResponseEntity<ApiResponse<Void>>` | [H07526 AuthService.logout](../../src/main/java/org/hlrcs/service/AuthService.java#L62) | `A00021` | — |
| [H06098 AuthController.getCurrentUser](../../src/main/java/org/hlrcs/controller/AuthController.java#L143) | — | — | `ResponseEntity<ApiResponse<UserProfileResponse>>` | [H07529 AuthService.getProfile](../../src/main/java/org/hlrcs/service/AuthService.java#L85) | `A00022` | — |
| [H06099 AuthController.updateProfile](../../src/main/java/org/hlrcs/controller/AuthController.java#L158) | — | `request · UpdateProfileRequest @Valid @RequestBody` | `ResponseEntity<ApiResponse<UserProfileResponse>>` | [H07530 AuthService.updateProfile](../../src/main/java/org/hlrcs/service/AuthService.java#L93) | `A00023` | — |
| [H06100 AuthController.changePassword](../../src/main/java/org/hlrcs/controller/AuthController.java#L173) | — | `request · ChangePasswordRequest @Valid @RequestBody` | `ResponseEntity<ApiResponse<Void>>` | [H07531 AuthService.changePassword](../../src/main/java/org/hlrcs/service/AuthService.java#L100) | `A00024` | — |

## [src/main/java/org/hlrcs/controller/PasswordResetController.java](../../src/main/java/org/hlrcs/controller/PasswordResetController.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H06327 PasswordResetController.send](../../src/main/java/org/hlrcs/controller/PasswordResetController.java#L31) | — | `body · Send @Valid @RequestBody` | `ApiResponse<PasswordResetService.Sent>` | [H08251 PasswordResetService.send](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L58) | `A00253` | — |
| [H06328 PasswordResetController.verify](../../src/main/java/org/hlrcs/controller/PasswordResetController.java#L43) | — | `body · Verify @Valid @RequestBody` | `ApiResponse<PasswordResetService.Verified>` | [H08252 PasswordResetService.verify](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L108) | `A00254` | — |
| [H06329 PasswordResetController.confirm](../../src/main/java/org/hlrcs/controller/PasswordResetController.java#L55) | — | `body · Confirm @Valid @RequestBody` | `ApiResponse<Void>` | [H08253 PasswordResetService.confirm](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L135) | `A00255` | — |
| [H06330 PasswordResetController.sendMine](../../src/main/java/org/hlrcs/controller/PasswordResetController.java#L68) | — | `body · Send @Valid @RequestBody` | `ApiResponse<PasswordResetService.Sent>` | [H08251 PasswordResetService.send](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L58)<br>[H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69) | `A00256` | — |
| [H06331 PasswordResetController.verifyMine](../../src/main/java/org/hlrcs/controller/PasswordResetController.java#L80) | — | `body · Verify @Valid @RequestBody` | `ApiResponse<PasswordResetService.Verified>` | [H08252 PasswordResetService.verify](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L108)<br>[H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69) | `A00257` | — |
| [H06332 PasswordResetController.confirmMine](../../src/main/java/org/hlrcs/controller/PasswordResetController.java#L92) | — | `body · Confirm @Valid @RequestBody` | `ApiResponse<Void>` | [H08253 PasswordResetService.confirm](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L135)<br>[H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69) | `A00258` | — |

## [src/main/java/org/hlrcs/dto/request/PasswordResetRequests.java](../../src/main/java/org/hlrcs/dto/request/PasswordResetRequests.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H06675 PasswordResetRequests.PasswordResetRequests](../../src/main/java/org/hlrcs/dto/request/PasswordResetRequests.java#L14) | — | — | — | — | — | — |

## [src/main/java/org/hlrcs/entity/PasswordResetChallenge.java](../../src/main/java/org/hlrcs/entity/PasswordResetChallenge.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H06713 PasswordResetChallenge.PasswordResetChallenge](../../src/main/java/org/hlrcs/entity/PasswordResetChallenge.java#L50) | — | `id · String` | — | — | — | — |

## [src/main/java/org/hlrcs/repository/PasswordResetChallengeRepository.java](../../src/main/java/org/hlrcs/repository/PasswordResetChallengeRepository.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H07020 PasswordResetChallengeRepository.findLocked](../../src/main/java/org/hlrcs/repository/PasswordResetChallengeRepository.java#L28) | [H08251 PasswordResetService.send](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L58)<br>[H08252 PasswordResetService.verify](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L108)<br>[H08253 PasswordResetService.confirm](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L135) | `id · String @Param("id")` | `Optional<PasswordResetChallenge>` | — | — | — |
| [H07021 PasswordResetChallengeRepository.deleteExpiredBefore](../../src/main/java/org/hlrcs/repository/PasswordResetChallengeRepository.java#L37) | [H08259 PasswordResetService.deleteExpired](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L231) | `cutoff · Instant @Param("cutoff")` | `void` | — | — | — |

## [src/main/java/org/hlrcs/repository/UserRepository.java](../../src/main/java/org/hlrcs/repository/UserRepository.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H07384 LivePrincipal.getUserId](../../src/main/java/org/hlrcs/repository/UserRepository.java#L22) | — | — | `Integer` | — | — | — |
| [H07385 LivePrincipal.getRole](../../src/main/java/org/hlrcs/repository/UserRepository.java#L22) | — | — | `org.hlrcs.entity.enums.UserRole` | — | — | — |
| [H07386 LivePrincipal.getStatus](../../src/main/java/org/hlrcs/repository/UserRepository.java#L22) | — | — | `org.hlrcs.entity.enums.UserStatus` | — | — | — |
| [H07387 LivePrincipal.getSessionVersion](../../src/main/java/org/hlrcs/repository/UserRepository.java#L22) | — | — | `Long` | — | — | — |
| [H07388 UserRepository.livePrincipals](../../src/main/java/org/hlrcs/repository/UserRepository.java#L29) | [H08518 RealtimeGateway.valid](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L142)<br>[H08520 RealtimeGateway.deliver](../../src/main/java/org/hlrcs/service/RealtimeGateway.java#L161) | `ids · Collection<Integer> @org.springframework.data.repository.query.Param("ids")` | `java.util.List<LivePrincipal>` | — | — | — |
| [H07389 UserRepository.countByRole](../../src/main/java/org/hlrcs/repository/UserRepository.java#L37) | [H07514 AdminOverviewService.overview](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L87) | `role · org.hlrcs.entity.enums.UserRole` | `long` | — | — | — |
| [H07390 UserRepository.countByStatus](../../src/main/java/org/hlrcs/repository/UserRepository.java#L44) | [H07514 AdminOverviewService.overview](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L87)<br>[H09294 AdminOverviewTests.overviewUsesDatabaseCountsAndNeverExposesPasswordsOrRawRegistrationDetails](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L93) | `status · org.hlrcs.entity.enums.UserStatus` | `long` | — | — | — |
| [H07391 UserRepository.findAdminAccounts](../../src/main/java/org/hlrcs/repository/UserRepository.java#L51) | [H07515 AdminOverviewService.accounts](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L105) | `role · org.hlrcs.entity.enums.UserRole @org.springframework.data.repository.query.Param("role")` · `query · String @org.springframework.data.repository.query.Param("query")` · `pageable · org.springframework.data.domain.Pageable` | `org.springframework.data.domain.Page<User>` | — | — | — |
| [H07392 UserRepository.findByRoleAndStatusOrderByUserIdAsc](../../src/main/java/org/hlrcs/repository/UserRepository.java#L59) | [H06219 HostPlanController.hosts](../../src/main/java/org/hlrcs/controller/HostPlanController.java#L32)<br>[H07514 AdminOverviewService.overview](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L87)<br>[H07540 AutomaticVerificationAssignment.assign](../../src/main/java/org/hlrcs/service/AutomaticVerificationAssignment.java#L81)<br>[H07740 CommunityCommentReportService.notifyAdmins](../../src/main/java/org/hlrcs/service/CommunityCommentReportService.java#L114)<br>[H07862 CommunityReportService.notifyAdmins](../../src/main/java/org/hlrcs/service/CommunityReportService.java#L162)<br>[H08084 HostPlanService.overview](../../src/main/java/org/hlrcs/service/HostPlanService.java#L323)<br>[H09308 AutomaticVerificationAssignmentTests.setup](../../src/test/java/org/hlrcs/AutomaticVerificationAssignmentTests.java#L43) | `role · org.hlrcs.entity.enums.UserRole` · `status · org.hlrcs.entity.enums.UserStatus` | `java.util.List<User>` | — | — | — |
| [H07393 UserRepository.findForRegistrationUpdate](../../src/main/java/org/hlrcs/repository/UserRepository.java#L67) | [H07517 AdminOverviewService.lockAccount](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L161)<br>[H07534 AutomaticPropertyVerification.verify](../../src/main/java/org/hlrcs/service/AutomaticPropertyVerification.java#L110)<br>[H07540 AutomaticVerificationAssignment.assign](../../src/main/java/org/hlrcs/service/AutomaticVerificationAssignment.java#L81)<br>[H07556 BankAccountService.lockLandlord](../../src/main/java/org/hlrcs/service/BankAccountService.java#L814)<br>[H07955 DevelopmentVerificationAssignments.apply](../../src/main/java/org/hlrcs/service/DevelopmentVerificationAssignments.java#L45)<br>[H07986 FavoriteService.actor](../../src/main/java/org/hlrcs/service/FavoriteService.java#L52)<br>[H08031 HostApplicationService.submit](../../src/main/java/org/hlrcs/service/HostApplicationService.java#L81)<br>[H08036 HostApplicationService.review](../../src/main/java/org/hlrcs/service/HostApplicationService.java#L200)<br>[H08042 HostOnboardingService.submit](../../src/main/java/org/hlrcs/service/HostOnboardingService.java#L63)<br>[H08058 HostPlanPurchaseService.reserve](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L205)<br>[H08061 HostPlanPurchaseService.recordPayment](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L300)<br>[H08077 HostPlanService.grant](../../src/main/java/org/hlrcs/service/HostPlanService.java#L179)<br>[H08079 HostPlanService.revoke](../../src/main/java/org/hlrcs/service/HostPlanService.java#L234)<br>[H08100 HostRoomTypeService.createWithRooms](../../src/main/java/org/hlrcs/service/HostRoomTypeService.java#L107) … | `id · Integer @org.springframework.data.repository.query.Param("id")` | `Optional<User>` | — | — | — |
| [H07394 UserRepository.findByGoogleSubject](../../src/main/java/org/hlrcs/repository/UserRepository.java#L77) | [H09223 AuthServiceImpl.loginWithVerifiedGoogleUser](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L231)<br>[H09599 GoogleAuthTests.createsUserWithDefaultRoleAndReusesGoogleSubject](../../src/test/java/org/hlrcs/GoogleAuthTests.java#L78) | `googleSubject · String` | `Optional<User>` | — | — | — |
| [H07395 UserRepository.findByEmail](../../src/main/java/org/hlrcs/repository/UserRepository.java#L85) | [H07430 CustomUserDetailsService.loadUserByUsername](../../src/main/java/org/hlrcs/security/CustomUserDetailsService.java#L49)<br>[H07455 BillingTestDataService.ensureTestTenant](../../src/main/java/org/hlrcs/seed/BillingTestDataService.java#L390)<br>[H09225 AuthServiceImpl.getCurrentUser](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L329)<br>[H09226 AuthServiceImpl.getCurrentUserOrNull](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L355)<br>[H09304 AdminOverviewTests.adminProvisionsEmailStaffAndTemporarySessionOnlyPermitsPasswordChange](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L238)<br>[H09366 CommunityAutoBacklogTests.pending](../../src/test/java/org/hlrcs/CommunityAutoBacklogTests.java#L228)<br>[H09638 HostDashboardTests.assignFixture](../../src/test/java/org/hlrcs/HostDashboardTests.java#L380)<br>[H09643 HostDashboardTests.supplementEditingIsScopedOwnedAndReentersPendingWithDocumentHistory](../../src/test/java/org/hlrcs/HostDashboardTests.java#L433)<br>[H09780 MessagingTests.actors](../../src/test/java/org/hlrcs/MessagingTests.java#L41)<br>[H09784 MessagingTests.communityContextChecksAuthorVisibilityAndDoesNotLeakHiddenPosts](../../src/test/java/org/hlrcs/MessagingTests.java#L85) | `email · String` | `Optional<User>` | — | — | — |
| [H07396 UserRepository.findByEmailIgnoreCase](../../src/main/java/org/hlrcs/repository/UserRepository.java#L93) | [H08360 PropertyGroupLifecycleService.syncContract](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L304)<br>[H08370 PropertyGroupLifecycleService.resendContractInvitation](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L869)<br>[H08371 PropertyGroupLifecycleService.buildContractStatusView](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L904) | `email · String` | `Optional<User>` | — | — | — |
| [H07397 UserRepository.findAllByEmailIgnoreCase](../../src/main/java/org/hlrcs/repository/UserRepository.java#L101) | [H08254 PasswordResetService.account](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L167) | `email · String` | `java.util.List<User>` | — | — | — |
| [H07398 UserRepository.findByPhoneNumberIn](../../src/main/java/org/hlrcs/repository/UserRepository.java#L109) | [H08254 PasswordResetService.account](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L167)<br>[H09819 PasswordRecoveryTests.setup](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L65) | `phones · Collection<String>` | `java.util.List<User>` | — | — | — |
| [H07399 UserRepository.findByPhoneNumber](../../src/main/java/org/hlrcs/repository/UserRepository.java#L117) | [H07430 CustomUserDetailsService.loadUserByUsername](../../src/main/java/org/hlrcs/security/CustomUserDetailsService.java#L49)<br>[H07431 CustomUserDetailsService.findAlternatePhone](../../src/main/java/org/hlrcs/security/CustomUserDetailsService.java#L74)<br>[H07647 BillingNotificationService.resolvePrimaryTenantUser](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L173)<br>[H08305 PhoneVerificationService.available](../../src/main/java/org/hlrcs/service/PhoneVerificationService.java#L74)<br>[H09843 PasswordRecoveryTests.phoneRegistrationRecordsItsExistingOtpProofAsVerifiedPhoneMetadata](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L285) | `phoneNumber · String` | `Optional<User>` | — | — | — |
| [H07400 UserRepository.existsByEmail](../../src/main/java/org/hlrcs/repository/UserRepository.java#L125) | [H09223 AuthServiceImpl.loginWithVerifiedGoogleUser](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L231)<br>[H09305 AdminOverviewTests.phoneStaffUsesSmsAndEmailDeliveryFailureRollsBackAccountAndAudit](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L302)<br>[H09601 GoogleAuthTests.rejectsForgedAndInvalidCredentials](../../src/test/java/org/hlrcs/GoogleAuthTests.java#L120)<br>[H09602 GoogleAuthTests.expoBrowserHandoffChecksSignedNonceAndCreatesSessionOnlyAtRedemption](../../src/test/java/org/hlrcs/GoogleAuthTests.java#L138) | `email · String` | `boolean` | — | — | — |
| [H07401 UserRepository.existsByEmailIgnoreCase](../../src/main/java/org/hlrcs/repository/UserRepository.java#L133) | [H08563 RegistrationOtpService.requireAvailable](../../src/main/java/org/hlrcs/service/RegistrationOtpService.java#L170) | `email · String` | `boolean` | — | — | — |
| [H07402 UserRepository.existsByPhoneNumberIn](../../src/main/java/org/hlrcs/repository/UserRepository.java#L141) | [H08563 RegistrationOtpService.requireAvailable](../../src/main/java/org/hlrcs/service/RegistrationOtpService.java#L170) | `phoneNumbers · Collection<String>` | `boolean` | — | — | — |
| [H07403 UserRepository.existsByPhoneNumberInAndUserIdNot](../../src/main/java/org/hlrcs/repository/UserRepository.java#L149) | [H09228 AuthServiceImpl.updateProfile](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L414) | `phoneNumbers · Collection<String>` · `userId · Integer` | `boolean` | — | — | — |

## [src/main/java/org/hlrcs/security/CustomAccessDeniedHandler.java](../../src/main/java/org/hlrcs/security/CustomAccessDeniedHandler.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H07419 CustomAccessDeniedHandler.CustomAccessDeniedHandler](../../src/main/java/org/hlrcs/security/CustomAccessDeniedHandler.java#L32) | — | `objectMapper · ObjectMapper` | — | — | — | — |
| [H07420 CustomAccessDeniedHandler.handle](../../src/main/java/org/hlrcs/security/CustomAccessDeniedHandler.java#L40) | — | `request · HttpServletRequest` · `response · HttpServletResponse` · `accessDeniedException · AccessDeniedException` | `void` | — | — | — |

## [src/main/java/org/hlrcs/security/CustomUserDetails.java](../../src/main/java/org/hlrcs/security/CustomUserDetails.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H07421 CustomUserDetails.CustomUserDetails](../../src/main/java/org/hlrcs/security/CustomUserDetails.java#L35) | — | `user · User` · `capabilities · List<String>` | — | — | — | — |
| [H07422 CustomUserDetails.getAuthorities](../../src/main/java/org/hlrcs/security/CustomUserDetails.java#L58) | — | — | `Collection<? extends GrantedAuthority>` | — | — | — |
| [H07423 CustomUserDetails.getPassword](../../src/main/java/org/hlrcs/security/CustomUserDetails.java#L67) | — | — | `String` | — | — | — |
| [H07424 CustomUserDetails.getUsername](../../src/main/java/org/hlrcs/security/CustomUserDetails.java#L76) | — | — | `String` | — | — | — |
| [H07425 CustomUserDetails.isAccountNonExpired](../../src/main/java/org/hlrcs/security/CustomUserDetails.java#L85) | — | — | `boolean` | — | — | — |
| [H07426 CustomUserDetails.isAccountNonLocked](../../src/main/java/org/hlrcs/security/CustomUserDetails.java#L94) | — | — | `boolean` | — | — | — |
| [H07427 CustomUserDetails.isCredentialsNonExpired](../../src/main/java/org/hlrcs/security/CustomUserDetails.java#L103) | — | — | `boolean` | — | — | — |
| [H07428 CustomUserDetails.isEnabled](../../src/main/java/org/hlrcs/security/CustomUserDetails.java#L112) | — | — | `boolean` | — | — | — |

## [src/main/java/org/hlrcs/security/CustomUserDetailsService.java](../../src/main/java/org/hlrcs/security/CustomUserDetailsService.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H07429 CustomUserDetailsService.CustomUserDetailsService](../../src/main/java/org/hlrcs/security/CustomUserDetailsService.java#L36) | — | `userRepository · UserRepository` · `userCapabilityRepository · UserCapabilityRepository` | — | — | — | — |
| [H07430 CustomUserDetailsService.loadUserByUsername](../../src/main/java/org/hlrcs/security/CustomUserDetailsService.java#L49) | [H07438 JwtAuthenticationFilter.doFilterInternal](../../src/main/java/org/hlrcs/security/JwtAuthenticationFilter.java#L56) | `email · String` | `CustomUserDetails` | [H07395 UserRepository.findByEmail](../../src/main/java/org/hlrcs/repository/UserRepository.java#L85)<br>[H07399 UserRepository.findByPhoneNumber](../../src/main/java/org/hlrcs/repository/UserRepository.java#L117)<br>[H07431 CustomUserDetailsService.findAlternatePhone](../../src/main/java/org/hlrcs/security/CustomUserDetailsService.java#L74)<br>[H07377 UserCapabilityRepository.findByUser_UserIdAndStatus](../../src/main/java/org/hlrcs/repository/UserCapabilityRepository.java#L42) | `users` · `user_capabilities` | — |
| [H07431 CustomUserDetailsService.findAlternatePhone](../../src/main/java/org/hlrcs/security/CustomUserDetailsService.java#L74) | [H07430 CustomUserDetailsService.loadUserByUsername](../../src/main/java/org/hlrcs/security/CustomUserDetailsService.java#L49) | `identifier · String` | `Optional<User>` | [H08547 RegistrationContact.localPhone](../../src/main/java/org/hlrcs/service/RegistrationContact.java#L79)<br>[H07399 UserRepository.findByPhoneNumber](../../src/main/java/org/hlrcs/repository/UserRepository.java#L117) | `users` | `(local == null) → trả về sớm` |

## [src/main/java/org/hlrcs/security/GoogleTokenVerifier.java](../../src/main/java/org/hlrcs/security/GoogleTokenVerifier.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H07432 GoogleTokenVerifier.GoogleTokenVerifier](../../src/main/java/org/hlrcs/security/GoogleTokenVerifier.java#L37) | — | `clientId · String @Value("${app.google.client-id:}")` | — | — | — | — |
| [H07433 GoogleTokenVerifier.verifyToken](../../src/main/java/org/hlrcs/security/GoogleTokenVerifier.java#L53) | [H07433 GoogleTokenVerifier.verifyToken](../../src/main/java/org/hlrcs/security/GoogleTokenVerifier.java#L53)<br>[H08019 GoogleBrowserSignIn.complete](../../src/main/java/org/hlrcs/service/GoogleBrowserSignIn.java#L117)<br>[H09222 AuthServiceImpl.loginWithGoogle](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L215)<br>[H10278 GoogleBrowserSignInTests.verifiesGoogleNonceAndRequiresBothProofAndCodeToRedeemExactlyOnce](../../src/test/java/org/hlrcs/service/GoogleBrowserSignInTests.java#L27) | `idToken · String` | `GoogleUserInfo` | [H07433 GoogleTokenVerifier.verifyToken](../../src/main/java/org/hlrcs/security/GoogleTokenVerifier.java#L53)<br>[H07434 GoogleTokenVerifier.verifyToken](../../src/main/java/org/hlrcs/security/GoogleTokenVerifier.java#L65) | — | — |
| [H07434 GoogleTokenVerifier.verifyToken](../../src/main/java/org/hlrcs/security/GoogleTokenVerifier.java#L65) | [H07433 GoogleTokenVerifier.verifyToken](../../src/main/java/org/hlrcs/security/GoogleTokenVerifier.java#L53)<br>[H08019 GoogleBrowserSignIn.complete](../../src/main/java/org/hlrcs/service/GoogleBrowserSignIn.java#L117)<br>[H09222 AuthServiceImpl.loginWithGoogle](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L215)<br>[H10278 GoogleBrowserSignInTests.verifiesGoogleNonceAndRequiresBothProofAndCodeToRedeemExactlyOnce](../../src/test/java/org/hlrcs/service/GoogleBrowserSignInTests.java#L27) | `idToken · String` · `expectedNonce · String` | `GoogleUserInfo` | — | — | `(clientId.isEmpty()) → dừng bằng ngoại lệ` · `AppException` |

## [src/main/java/org/hlrcs/security/JwtAuthenticationEntryPoint.java](../../src/main/java/org/hlrcs/security/JwtAuthenticationEntryPoint.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H07435 JwtAuthenticationEntryPoint.JwtAuthenticationEntryPoint](../../src/main/java/org/hlrcs/security/JwtAuthenticationEntryPoint.java#L32) | — | `objectMapper · ObjectMapper` | — | — | — | — |
| [H07436 JwtAuthenticationEntryPoint.commence](../../src/main/java/org/hlrcs/security/JwtAuthenticationEntryPoint.java#L40) | — | `request · HttpServletRequest` · `response · HttpServletResponse` · `authException · AuthenticationException` | `void` | — | — | — |

## [src/main/java/org/hlrcs/security/JwtAuthenticationFilter.java](../../src/main/java/org/hlrcs/security/JwtAuthenticationFilter.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H07437 JwtAuthenticationFilter.JwtAuthenticationFilter](../../src/main/java/org/hlrcs/security/JwtAuthenticationFilter.java#L44) | — | `tokenProvider · JwtTokenProvider` · `customUserDetailsService · CustomUserDetailsService` · `objectMapper · ObjectMapper` | — | — | — | — |
| [H07438 JwtAuthenticationFilter.doFilterInternal](../../src/main/java/org/hlrcs/security/JwtAuthenticationFilter.java#L56) | — | `request · HttpServletRequest` · `response · HttpServletResponse` · `filterChain · FilterChain` | `void` | [H07440 JwtAuthenticationFilter.getJwtFromRequest](../../src/main/java/org/hlrcs/security/JwtAuthenticationFilter.java#L113)<br>[H07447 JwtTokenProvider.readClaims](../../src/main/java/org/hlrcs/security/JwtTokenProvider.java#L112)<br>[H07430 CustomUserDetailsService.loadUserByUsername](../../src/main/java/org/hlrcs/security/CustomUserDetailsService.java#L49)<br>[H07445 JwtTokenProvider.isCurrentSession](../../src/main/java/org/hlrcs/security/JwtTokenProvider.java#L90)<br>[H07446 JwtTokenProvider.isCurrentSession](../../src/main/java/org/hlrcs/security/JwtTokenProvider.java#L101)<br>[H07439 JwtAuthenticationFilter.requiresPasswordChange](../../src/main/java/org/hlrcs/security/JwtAuthenticationFilter.java#L96) | — | — |
| [H07439 JwtAuthenticationFilter.requiresPasswordChange](../../src/main/java/org/hlrcs/security/JwtAuthenticationFilter.java#L96) | [H07438 JwtAuthenticationFilter.doFilterInternal](../../src/main/java/org/hlrcs/security/JwtAuthenticationFilter.java#L56) | `request · HttpServletRequest` | `boolean` | — | — | — |
| [H07440 JwtAuthenticationFilter.getJwtFromRequest](../../src/main/java/org/hlrcs/security/JwtAuthenticationFilter.java#L113) | [H07438 JwtAuthenticationFilter.doFilterInternal](../../src/main/java/org/hlrcs/security/JwtAuthenticationFilter.java#L56) | `request · HttpServletRequest` | `String` | — | — | `(StringUtils.hasText(bearerToken) && bearerToken.startsWith(…)) → trả về sớm` · `(….equals(cookie.getName())) → trả về sớm` |

## [src/main/java/org/hlrcs/security/JwtTokenProvider.java](../../src/main/java/org/hlrcs/security/JwtTokenProvider.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H07441 JwtTokenProvider.getSigningKey](../../src/main/java/org/hlrcs/security/JwtTokenProvider.java#L38) | [H07443 JwtTokenProvider.generateTokenFromUser](../../src/main/java/org/hlrcs/security/JwtTokenProvider.java#L59)<br>[H07447 JwtTokenProvider.readClaims](../../src/main/java/org/hlrcs/security/JwtTokenProvider.java#L112) | — | `SecretKey` | — | — | — |
| [H07442 JwtTokenProvider.generateToken](../../src/main/java/org/hlrcs/security/JwtTokenProvider.java#L48) | [H09221 AuthServiceImpl.login](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L166) | `authentication · Authentication` | `String` | [H07443 JwtTokenProvider.generateTokenFromUser](../../src/main/java/org/hlrcs/security/JwtTokenProvider.java#L59) | — | — |
| [H07443 JwtTokenProvider.generateTokenFromUser](../../src/main/java/org/hlrcs/security/JwtTokenProvider.java#L59) | [H07442 JwtTokenProvider.generateToken](../../src/main/java/org/hlrcs/security/JwtTokenProvider.java#L48)<br>[H09220 AuthServiceImpl.register](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L101)<br>[H09223 AuthServiceImpl.loginWithVerifiedGoogleUser](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L231)<br>[H09272 AccommodationTests.postTemplatesUseOwnedPublicVacanciesAndExistingShareLinksReflectOccupancy](../../src/test/java/org/hlrcs/AccommodationTests.java#L151)<br>[H09275 AccommodationTests.recommendationsClarifyAndReturnOnlyCurrentEligibleRooms](../../src/test/java/org/hlrcs/AccommodationTests.java#L271)<br>[H09279 AccommodationTests.locationLookupKeepsHostAuthorizationAndValidatesPublicCoordinates](../../src/test/java/org/hlrcs/AccommodationTests.java#L412)<br>[H09280 AccommodationTests.onlyApprovedActiveCompleteAccommodationIsPublicEvenForMembers](../../src/test/java/org/hlrcs/AccommodationTests.java#L423)<br>[H09292 AdminOverviewTests.get](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L80)<br>[H09297 AdminOverviewTests.activatingAnExistingInactiveAccountDoesNotRestoreItsOldSession](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L127)<br>[H09299 AdminOverviewTests.changeStatus](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L188)<br>[H09306 AdminOverviewTests.createStaff](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L332)<br>[H09323 AvailabilityConfirmationTests.call](../../src/test/java/org/hlrcs/AvailabilityConfirmationTests.java#L73)<br>[H09334 BillingDispatchAndTenantPortalTests.fullDispatchTenantIsolationReadingNoticePushTokensAndPaymentProofWorkflow](../../src/test/java/org/hlrcs/BillingDispatchAndTenantPortalTests.java#L87)<br>[H09343 BillingSettingsAndWebhookTests.fullVietQrDynamicAmountAndBankReconciliationWebhookWorkflow](../../src/test/java/org/hlrcs/BillingSettingsAndWebhookTests.java#L98) … | `user · User` | `String` | [H07441 JwtTokenProvider.getSigningKey](../../src/main/java/org/hlrcs/security/JwtTokenProvider.java#L38) | — | — |
| [H07444 JwtTokenProvider.getUsernameFromJWT](../../src/main/java/org/hlrcs/security/JwtTokenProvider.java#L80) | [H09638 HostDashboardTests.assignFixture](../../src/test/java/org/hlrcs/HostDashboardTests.java#L380)<br>[H09643 HostDashboardTests.supplementEditingIsScopedOwnedAndReentersPendingWithDocumentHistory](../../src/test/java/org/hlrcs/HostDashboardTests.java#L433) | `token · String` | `String` | [H07447 JwtTokenProvider.readClaims](../../src/main/java/org/hlrcs/security/JwtTokenProvider.java#L112) | — | — |
| [H07445 JwtTokenProvider.isCurrentSession](../../src/main/java/org/hlrcs/security/JwtTokenProvider.java#L90) | [H07438 JwtAuthenticationFilter.doFilterInternal](../../src/main/java/org/hlrcs/security/JwtAuthenticationFilter.java#L56)<br>[H07445 JwtTokenProvider.isCurrentSession](../../src/main/java/org/hlrcs/security/JwtTokenProvider.java#L90)<br>[H07823 CommunityRealtimeService.valid](../../src/main/java/org/hlrcs/service/CommunityRealtimeService.java#L95)<br>[H10230 F.F](../../src/test/java/org/hlrcs/service/CommunityRealtimeMatrixTest.java#L35) | `token · String` · `user · User` | `boolean` | [H07447 JwtTokenProvider.readClaims](../../src/main/java/org/hlrcs/security/JwtTokenProvider.java#L112)<br>[H07445 JwtTokenProvider.isCurrentSession](../../src/main/java/org/hlrcs/security/JwtTokenProvider.java#L90)<br>[H07446 JwtTokenProvider.isCurrentSession](../../src/main/java/org/hlrcs/security/JwtTokenProvider.java#L101) | — | — |
| [H07446 JwtTokenProvider.isCurrentSession](../../src/main/java/org/hlrcs/security/JwtTokenProvider.java#L101) | [H07438 JwtAuthenticationFilter.doFilterInternal](../../src/main/java/org/hlrcs/security/JwtAuthenticationFilter.java#L56)<br>[H07445 JwtTokenProvider.isCurrentSession](../../src/main/java/org/hlrcs/security/JwtTokenProvider.java#L90)<br>[H07823 CommunityRealtimeService.valid](../../src/main/java/org/hlrcs/service/CommunityRealtimeService.java#L95)<br>[H10230 F.F](../../src/test/java/org/hlrcs/service/CommunityRealtimeMatrixTest.java#L35) | `claims · Claims` · `user · User` | `boolean` | — | — | — |
| [H07447 JwtTokenProvider.readClaims](../../src/main/java/org/hlrcs/security/JwtTokenProvider.java#L112) | [H07438 JwtAuthenticationFilter.doFilterInternal](../../src/main/java/org/hlrcs/security/JwtAuthenticationFilter.java#L56)<br>[H07444 JwtTokenProvider.getUsernameFromJWT](../../src/main/java/org/hlrcs/security/JwtTokenProvider.java#L80)<br>[H07445 JwtTokenProvider.isCurrentSession](../../src/main/java/org/hlrcs/security/JwtTokenProvider.java#L90) | `token · String` | `Claims` | [H07441 JwtTokenProvider.getSigningKey](../../src/main/java/org/hlrcs/security/JwtTokenProvider.java#L38) | — | — |

## [src/main/java/org/hlrcs/service/AuthService.java](../../src/main/java/org/hlrcs/service/AuthService.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H07522 AuthService.register](../../src/main/java/org/hlrcs/service/AuthService.java#L32) | [H06094 AuthController.register](../../src/main/java/org/hlrcs/controller/AuthController.java#L82) | `request · RegisterRequest` | `AuthResponse` | [H09220 AuthServiceImpl.register](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L101) | — | — |
| [H07523 AuthService.login](../../src/main/java/org/hlrcs/service/AuthService.java#L40) | [H06095 AuthController.login](../../src/main/java/org/hlrcs/controller/AuthController.java#L99) | `request · LoginRequest` | `AuthResponse` | [H09221 AuthServiceImpl.login](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L166) | — | — |
| [H07524 AuthService.loginWithGoogle](../../src/main/java/org/hlrcs/service/AuthService.java#L48) | [H06096 AuthController.googleLogin](../../src/main/java/org/hlrcs/controller/AuthController.java#L114) | `request · GoogleLoginRequest` | `AuthResponse` | [H09222 AuthServiceImpl.loginWithGoogle](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L215) | — | — |
| [H07525 AuthService.loginWithVerifiedGoogleUser](../../src/main/java/org/hlrcs/service/AuthService.java#L55) | [H06176 GoogleBrowserSignInController.redeem](../../src/main/java/org/hlrcs/controller/GoogleBrowserSignInController.java#L74) | `googleUser · GoogleUserInfo` | `AuthResponse` | [H09223 AuthServiceImpl.loginWithVerifiedGoogleUser](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L231) | — | — |
| [H07526 AuthService.logout](../../src/main/java/org/hlrcs/service/AuthService.java#L62) | [H06097 AuthController.logout](../../src/main/java/org/hlrcs/controller/AuthController.java#L129) | `request · HttpServletRequest` · `response · HttpServletResponse` | `void` | [H09224 AuthServiceImpl.logout](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L302) | — | — |
| [H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69) | [H06053 HostPlanConfiguration.addInterceptors](../../src/main/java/org/hlrcs/configuration/HostPlanConfiguration.java#L30)<br>[H06054 HostPlanConfiguration.preHandle](../../src/main/java/org/hlrcs/configuration/HostPlanConfiguration.java#L37)<br>[H06159 CommunityRealtimeController.events](../../src/main/java/org/hlrcs/controller/CommunityRealtimeController.java#L37)<br>[H06221 HostPlanController.mine](../../src/main/java/org/hlrcs/controller/HostPlanController.java#L54)<br>[H06302 MessagingHubController.hub](../../src/main/java/org/hlrcs/controller/MessagingHubController.java#L87)<br>[H06330 PasswordResetController.sendMine](../../src/main/java/org/hlrcs/controller/PasswordResetController.java#L68)<br>[H06331 PasswordResetController.verifyMine](../../src/main/java/org/hlrcs/controller/PasswordResetController.java#L80)<br>[H06332 PasswordResetController.confirmMine](../../src/main/java/org/hlrcs/controller/PasswordResetController.java#L92)<br>[H06362 PushTokenController.register](../../src/main/java/org/hlrcs/controller/PushTokenController.java#L52)<br>[H06363 PushTokenController.unregister](../../src/main/java/org/hlrcs/controller/PushTokenController.java#L72)<br>[H06421 RoomDepositController.summary](../../src/main/java/org/hlrcs/controller/RoomDepositController.java#L137)<br>[H06422 RoomDepositController.accounts](../../src/main/java/org/hlrcs/controller/RoomDepositController.java#L147)<br>[H06423 RoomDepositController.connect](../../src/main/java/org/hlrcs/controller/RoomDepositController.java#L158)<br>[H06424 RoomDepositController.select](../../src/main/java/org/hlrcs/controller/RoomDepositController.java#L169) … | — | `User` | [H09225 AuthServiceImpl.getCurrentUser](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L329) | — | — |
| [H07528 AuthService.getCurrentUserOrNull](../../src/main/java/org/hlrcs/service/AuthService.java#L76) | [H06364 RealtimeController.session](../../src/main/java/org/hlrcs/controller/RealtimeController.java#L42)<br>[H07713 CommunityCommentHistoryService.history](../../src/main/java/org/hlrcs/service/CommunityCommentHistoryService.java#L64)<br>[H07771 CommunityCommentService.optionalCurrentUser](../../src/main/java/org/hlrcs/service/CommunityCommentService.java#L378)<br>[H07899 CommunityService.reportedPostIds](../../src/main/java/org/hlrcs/service/CommunityService.java#L428) | — | `User` | [H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69)<br>[H09226 AuthServiceImpl.getCurrentUserOrNull](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L355) | — | — |
| [H07529 AuthService.getProfile](../../src/main/java/org/hlrcs/service/AuthService.java#L85) | [H06098 AuthController.getCurrentUser](../../src/main/java/org/hlrcs/controller/AuthController.java#L143)<br>[H06335 PhoneVerificationController.send](../../src/main/java/org/hlrcs/controller/PhoneVerificationController.java#L44)<br>[H06336 PhoneVerificationController.verify](../../src/main/java/org/hlrcs/controller/PhoneVerificationController.java#L56)<br>[H06337 PhoneVerificationController.confirm](../../src/main/java/org/hlrcs/controller/PhoneVerificationController.java#L71) | — | `UserProfileResponse` | [H09227 AuthServiceImpl.getProfile](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L377) | — | — |
| [H07530 AuthService.updateProfile](../../src/main/java/org/hlrcs/service/AuthService.java#L93) | [H06099 AuthController.updateProfile](../../src/main/java/org/hlrcs/controller/AuthController.java#L158) | `request · UpdateProfileRequest` | `UserProfileResponse` | [H09228 AuthServiceImpl.updateProfile](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L414) | — | — |
| [H07531 AuthService.changePassword](../../src/main/java/org/hlrcs/service/AuthService.java#L100) | [H06100 AuthController.changePassword](../../src/main/java/org/hlrcs/controller/AuthController.java#L173) | `request · ChangePasswordRequest` | `void` | [H09230 AuthServiceImpl.changePassword](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L503) | — | — |

## [src/main/java/org/hlrcs/service/PasswordResetService.java](../../src/main/java/org/hlrcs/service/PasswordResetService.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H08251 PasswordResetService.send](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L58) | [H06327 PasswordResetController.send](../../src/main/java/org/hlrcs/controller/PasswordResetController.java#L31)<br>[H06330 PasswordResetController.sendMine](../../src/main/java/org/hlrcs/controller/PasswordResetController.java#L68) | `identifier · String` · `expectedUserId · Integer` | `Sent` | [H08257 PasswordResetService.contact](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L210)<br>[H08254 PasswordResetService.account](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L167)<br>[H07020 PasswordResetChallengeRepository.findLocked](../../src/main/java/org/hlrcs/repository/PasswordResetChallengeRepository.java#L28)<br>[H08258 PasswordResetService.key](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L220)<br>[H08296 PhoneOtpProvider.send](../../src/main/java/org/hlrcs/service/PhoneOtpProvider.java#L23)<br>[H08557 RegistrationOtpSender.sendPasswordResetEmail](../../src/main/java/org/hlrcs/service/RegistrationOtpSender.java#L51) | `password_reset_challenges` | `(challenge.getSentAt() != null && now.isBefore(challenge.getSentAt().plusSeconds(60))) → dừng bằng ngoại lệ` · `(challenge.getSends() >= 10) → dừng bằng ngoại lệ` · `AppException` |
| [H08252 PasswordResetService.verify](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L108) | [H06328 PasswordResetController.verify](../../src/main/java/org/hlrcs/controller/PasswordResetController.java#L43)<br>[H06331 PasswordResetController.verifyMine](../../src/main/java/org/hlrcs/controller/PasswordResetController.java#L80) | `identifier · String` · `code · String` · `expectedUserId · Integer` | `Verified` | [H08257 PasswordResetService.contact](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L210)<br>[H08254 PasswordResetService.account](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L167)<br>[H07020 PasswordResetChallengeRepository.findLocked](../../src/main/java/org/hlrcs/repository/PasswordResetChallengeRepository.java#L28)<br>[H08258 PasswordResetService.key](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L220)<br>[H08255 PasswordResetService.bound](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L191)<br>[H08256 PasswordResetService.invalidCode](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L201)<br>[H08297 PhoneOtpProvider.check](../../src/main/java/org/hlrcs/service/PhoneOtpProvider.java#L30) | `password_reset_challenges` | `(!bound(challenge, user) &#124;&#124; challenge.isVerified() &#124;&#124; challenge.getFailedAttempts() >= 5) → dừng bằng ngoại lệ` |
| [H08253 PasswordResetService.confirm](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L135) | [H06329 PasswordResetController.confirm](../../src/main/java/org/hlrcs/controller/PasswordResetController.java#L55)<br>[H06332 PasswordResetController.confirmMine](../../src/main/java/org/hlrcs/controller/PasswordResetController.java#L92) | `identifier · String` · `token · String` · `password · String` · `expectedUserId · Integer` | `void` | [H08257 PasswordResetService.contact](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L210)<br>[H08254 PasswordResetService.account](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L167)<br>[H07020 PasswordResetChallengeRepository.findLocked](../../src/main/java/org/hlrcs/repository/PasswordResetChallengeRepository.java#L28)<br>[H08258 PasswordResetService.key](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L220)<br>[H08255 PasswordResetService.bound](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L191) | `password_reset_challenges` · `users` | `(encoder.matches(password, user.getPasswordHash())) → dừng bằng ngoại lệ` · `FieldValidationException` |
| [H08254 PasswordResetService.account](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L167) | [H08251 PasswordResetService.send](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L58)<br>[H08252 PasswordResetService.verify](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L108)<br>[H08253 PasswordResetService.confirm](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L135) | `contact · RegistrationContact` · `expectedUserId · Integer` | `User` | [H07398 UserRepository.findByPhoneNumberIn](../../src/main/java/org/hlrcs/repository/UserRepository.java#L109)<br>[H07397 UserRepository.findAllByEmailIgnoreCase](../../src/main/java/org/hlrcs/repository/UserRepository.java#L101)<br>[H07393 UserRepository.findForRegistrationUpdate](../../src/main/java/org/hlrcs/repository/UserRepository.java#L67) | `users` | `(expectedUserId != null && (user == null &#124;&#124; !expectedUserId.equals(user.getUserId()))) → dừng bằng ngoại lệ` · `(user == null &#124;&#124; user.getStatus() != UserStatus.ACTIVE) → trả về sớm` · `((user.getPhoneVerifiedAt() == null && !phoneRegistration) &#124;&#124; !contact.phoneVariants().contains(user.getPhoneNumber())) → trả về sớm` · `(!contact.identifier().equalsIgnoreCase(user.getEmail())) → trả về sớm` · `FieldValidationException` |
| [H08255 PasswordResetService.bound](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L191) | [H08252 PasswordResetService.verify](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L108)<br>[H08253 PasswordResetService.confirm](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L135) | `challenge · PasswordResetChallenge` · `user · User` | `boolean` | — | — | — |
| [H08256 PasswordResetService.invalidCode](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L201) | [H08252 PasswordResetService.verify](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L108) | — | `FieldValidationException` | — | — | — |
| [H08257 PasswordResetService.contact](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L210) | [H08251 PasswordResetService.send](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L58)<br>[H08252 PasswordResetService.verify](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L108)<br>[H08253 PasswordResetService.confirm](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L135) | `value · String` | `RegistrationContact` | — | — | — |
| [H08258 PasswordResetService.key](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L220) | [H08251 PasswordResetService.send](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L58)<br>[H08252 PasswordResetService.verify](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L108)<br>[H08253 PasswordResetService.confirm](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L135) | `contact · RegistrationContact` | `String` | — | — | `IllegalStateException` |
| [H08259 PasswordResetService.deleteExpired](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L231) | — | — | `void` | [H07021 PasswordResetChallengeRepository.deleteExpiredBefore](../../src/main/java/org/hlrcs/repository/PasswordResetChallengeRepository.java#L37) | `password_reset_challenges` | — |

## [src/main/java/org/hlrcs/service/PasswordRules.java](../../src/main/java/org/hlrcs/service/PasswordRules.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H08260 PasswordRules.PasswordRules](../../src/main/java/org/hlrcs/service/PasswordRules.java#L18) | — | — | — | — | — | — |
| [H08261 PasswordRules.validate](../../src/main/java/org/hlrcs/service/PasswordRules.java#L26) | [H08262 PasswordRules.validateInitialChange](../../src/main/java/org/hlrcs/service/PasswordRules.java#L38) | `value · String` | `void` | — | — | `(value == null &#124;&#124; value.isBlank() &#124;&#124; value.length() < 6 &#124;&#124; value.getBytes(StandardCharsets.UTF_8).length > 72) → dừng bằng ngoại lệ` · `FieldValidationException` |
| [H08262 PasswordRules.validateInitialChange](../../src/main/java/org/hlrcs/service/PasswordRules.java#L38) | — | `value · String` | `void` | [H08261 PasswordRules.validate](../../src/main/java/org/hlrcs/service/PasswordRules.java#L26) | — | `(!INITIAL_CHANGE.matcher(value).matches()) → dừng bằng ngoại lệ` · `FieldValidationException` |

## [src/main/java/org/hlrcs/service/PhoneOtpProvider.java](../../src/main/java/org/hlrcs/service/PhoneOtpProvider.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H08296 PhoneOtpProvider.send](../../src/main/java/org/hlrcs/service/PhoneOtpProvider.java#L23) | [H08251 PasswordResetService.send](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L58)<br>[H08306 PhoneVerificationService.send](../../src/main/java/org/hlrcs/service/PhoneVerificationService.java#L90)<br>[H08560 RegistrationOtpService.send](../../src/main/java/org/hlrcs/service/RegistrationOtpService.java#L66)<br>[H09852 PhoneVerificationTests.prepare](../../src/test/java/org/hlrcs/PhoneVerificationTests.java#L57)<br>[H09862 PhoneVerificationTests.providerFailureDoesNotPretendToSendOrChangeProfile](../../src/test/java/org/hlrcs/PhoneVerificationTests.java#L132)<br>[H09863 PhoneVerificationTests.esmsHashRejectsWrongAndOldCodesAndIsConsumedOnlyAfterApproval](../../src/test/java/org/hlrcs/PhoneVerificationTests.java#L137)<br>[H09935 RegistrationOtpTestSupport.captureCode](../../src/test/java/org/hlrcs/RegistrationOtpTestSupport.java#L37) | `e164Phone · String` | `SentOtp` | — | — | — |
| [H08297 PhoneOtpProvider.check](../../src/main/java/org/hlrcs/service/PhoneOtpProvider.java#L30) | [H08252 PasswordResetService.verify](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L108)<br>[H08307 PhoneVerificationService.verify](../../src/main/java/org/hlrcs/service/PhoneVerificationService.java#L119)<br>[H08561 RegistrationOtpService.verify](../../src/main/java/org/hlrcs/service/RegistrationOtpService.java#L116)<br>[H09852 PhoneVerificationTests.prepare](../../src/test/java/org/hlrcs/PhoneVerificationTests.java#L57) | `verificationSid · String` · `code · String` | `boolean` | — | — | — |
| [H08298 PhoneOtpProvider.sendMessage](../../src/main/java/org/hlrcs/service/PhoneOtpProvider.java#L39) | [H07914 ContractSigningOtp.send](../../src/main/java/org/hlrcs/service/ContractSigningOtp.java#L98)<br>[H08299 PhoneOtpProvider.sendInvitation](../../src/main/java/org/hlrcs/service/PhoneOtpProvider.java#L48)<br>[H09951 RentalContractLocalSigningTests.localLinkOpensAndSupportsOtpOnTheSameMachineWithoutSendingAnInvite](../../src/test/java/org/hlrcs/RentalContractLocalSigningTests.java#L96)<br>[H09977 RentalContractTests.invitesByEmailAfterOwnerSignsAndVerifiesBothSignaturesBySmsOtp](../../src/test/java/org/hlrcs/RentalContractTests.java#L738) | `e164Phone · String` · `content · String` | `String` | — | — | `AppException` |
| [H08299 PhoneOtpProvider.sendInvitation](../../src/main/java/org/hlrcs/service/PhoneOtpProvider.java#L48) | — | `e164Phone · String` · `content · String` | `String` | [H08298 PhoneOtpProvider.sendMessage](../../src/main/java/org/hlrcs/service/PhoneOtpProvider.java#L39) | — | — |
| [H08300 TemplateRejected.TemplateRejected](../../src/main/java/org/hlrcs/service/PhoneOtpProvider.java#L62) | — | `message · String` | — | — | — | — |

## [src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H09219 AuthServiceImpl.AuthServiceImpl](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L73) | — | `userRepository · UserRepository` · `userCapabilityRepository · UserCapabilityRepository` · `passwordEncoder · PasswordEncoder` · `authenticationManager · AuthenticationManager` · `tokenProvider · JwtTokenProvider` · `googleTokenVerifier · GoogleTokenVerifier` · `registrationOtp · RegistrationOtpService` · `phoneVerification · org.hlrcs.service.PhoneVerificationService` | — | — | — | — |
| [H09220 AuthServiceImpl.register](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L101) | [H07522 AuthService.register](../../src/main/java/org/hlrcs/service/AuthService.java#L32) | `request · RegisterRequest` | `AuthResponse` | [H08543 RegistrationContact.parse](../../src/main/java/org/hlrcs/service/RegistrationContact.java#L34)<br>[H08562 RegistrationOtpService.consume](../../src/main/java/org/hlrcs/service/RegistrationOtpService.java#L150)<br>[H08364 PropertyGroupLifecycleService.syncForVerifiedUser](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L573)<br>[H07443 JwtTokenProvider.generateTokenFromUser](../../src/main/java/org/hlrcs/security/JwtTokenProvider.java#L59) | `users` | `(hasEmail == hasPhone) → dừng bằng ngoại lệ` · `(contact.phone() != hasPhone) → dừng bằng ngoại lệ` · `(request.getPassword().getBytes(StandardCharsets.UTF_8).length > 72) → dừng bằng ngoại lệ` · `FieldValidationException, AppException` |
| [H09221 AuthServiceImpl.login](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L166) | [H07523 AuthService.login](../../src/main/java/org/hlrcs/service/AuthService.java#L40) | `request · LoginRequest` | `AuthResponse` | [H07442 JwtTokenProvider.generateToken](../../src/main/java/org/hlrcs/security/JwtTokenProvider.java#L48) | — | `(user.getStatus() != UserStatus.ACTIVE) → dừng bằng ngoại lệ` · `AppException` |
| [H09222 AuthServiceImpl.loginWithGoogle](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L215) | [H07524 AuthService.loginWithGoogle](../../src/main/java/org/hlrcs/service/AuthService.java#L48) | `request · GoogleLoginRequest` | `AuthResponse` | [H09223 AuthServiceImpl.loginWithVerifiedGoogleUser](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L231)<br>[H07433 GoogleTokenVerifier.verifyToken](../../src/main/java/org/hlrcs/security/GoogleTokenVerifier.java#L53)<br>[H07434 GoogleTokenVerifier.verifyToken](../../src/main/java/org/hlrcs/security/GoogleTokenVerifier.java#L65) | — | — |
| [H09223 AuthServiceImpl.loginWithVerifiedGoogleUser](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L231) | [H07525 AuthService.loginWithVerifiedGoogleUser](../../src/main/java/org/hlrcs/service/AuthService.java#L55)<br>[H09222 AuthServiceImpl.loginWithGoogle](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L215) | `googleUser · GoogleUserInfo` | `AuthResponse` | [H07394 UserRepository.findByGoogleSubject](../../src/main/java/org/hlrcs/repository/UserRepository.java#L77)<br>[H07400 UserRepository.existsByEmail](../../src/main/java/org/hlrcs/repository/UserRepository.java#L125)<br>[H08364 PropertyGroupLifecycleService.syncForVerifiedUser](../../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java#L573)<br>[H07377 UserCapabilityRepository.findByUser_UserIdAndStatus](../../src/main/java/org/hlrcs/repository/UserCapabilityRepository.java#L42)<br>[H07443 JwtTokenProvider.generateTokenFromUser](../../src/main/java/org/hlrcs/security/JwtTokenProvider.java#L59) | `users` · `user_capabilities` | `(userRepository.existsByEmail(email)) → dừng bằng ngoại lệ` · `(user.getStatus() != UserStatus.ACTIVE) → dừng bằng ngoại lệ` · `AppException` |
| [H09224 AuthServiceImpl.logout](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L302) | [H07526 AuthService.logout](../../src/main/java/org/hlrcs/service/AuthService.java#L62) | `request · HttpServletRequest` · `response · HttpServletResponse` | `void` | — | — | — |
| [H09225 AuthServiceImpl.getCurrentUser](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L329) | [H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69)<br>[H09227 AuthServiceImpl.getProfile](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L377)<br>[H09228 AuthServiceImpl.updateProfile](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L414) | — | `User` | [H07395 UserRepository.findByEmail](../../src/main/java/org/hlrcs/repository/UserRepository.java#L85) | `users` | `(authentication == null &#124;&#124; !authentication.isAuthenticated() &#124;&#124; ….equals(authentication.getPrincipal())) → dừng bằng ngoại lệ` · `AppException` |
| [H09226 AuthServiceImpl.getCurrentUserOrNull](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L355) | [H07528 AuthService.getCurrentUserOrNull](../../src/main/java/org/hlrcs/service/AuthService.java#L76) | — | `User` | [H07395 UserRepository.findByEmail](../../src/main/java/org/hlrcs/repository/UserRepository.java#L85) | `users` | `(authentication == null &#124;&#124; !authentication.isAuthenticated() &#124;&#124; ….equals(authentication.getPrincipal())) → trả về sớm` |
| [H09227 AuthServiceImpl.getProfile](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L377) | [H07529 AuthService.getProfile](../../src/main/java/org/hlrcs/service/AuthService.java#L85) | — | `UserProfileResponse` | [H09225 AuthServiceImpl.getCurrentUser](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L329)<br>[H07377 UserCapabilityRepository.findByUser_UserIdAndStatus](../../src/main/java/org/hlrcs/repository/UserCapabilityRepository.java#L42) | `user_capabilities` | — |
| [H09228 AuthServiceImpl.updateProfile](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L414) | [H07530 AuthService.updateProfile](../../src/main/java/org/hlrcs/service/AuthService.java#L93) | `request · UpdateProfileRequest` | `UserProfileResponse` | [H07393 UserRepository.findForRegistrationUpdate](../../src/main/java/org/hlrcs/repository/UserRepository.java#L67)<br>[H09225 AuthServiceImpl.getCurrentUser](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L329)<br>[H08309 PhoneVerificationService.consume](../../src/main/java/org/hlrcs/service/PhoneVerificationService.java#L157)<br>[H07403 UserRepository.existsByPhoneNumberInAndUserIdNot](../../src/main/java/org/hlrcs/repository/UserRepository.java#L149)<br>[H08543 RegistrationContact.parse](../../src/main/java/org/hlrcs/service/RegistrationContact.java#L34)<br>[H09229 AuthServiceImpl.validateAvatar](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L476)<br>[H07377 UserCapabilityRepository.findByUser_UserIdAndStatus](../../src/main/java/org/hlrcs/repository/UserCapabilityRepository.java#L42) | `users` · `user_capabilities` | `BadRequestException` |
| [H09229 AuthServiceImpl.validateAvatar](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L476) | [H09228 AuthServiceImpl.updateProfile](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L414) | `avatar · String` | `void` | — | — | `(avatar.isEmpty()) → trả về sớm` · `(!avatar.matches(…)) → dừng bằng ngoại lệ` · `(bytes.length > 2621440) → dừng bằng ngoại lệ` · `(!valid) → dừng bằng ngoại lệ` · `BadRequestException` |
| [H09230 AuthServiceImpl.changePassword](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L503) | [H07531 AuthService.changePassword](../../src/main/java/org/hlrcs/service/AuthService.java#L100) | `request · ChangePasswordRequest` | `void` | [H07393 UserRepository.findForRegistrationUpdate](../../src/main/java/org/hlrcs/repository/UserRepository.java#L67) | `users` | `(authentication == null &#124;&#124; !(authentication.getPrincipal() instanceof CustomUserDetails principal)) → dừng bằng ngoại lệ` · `(user.getStatus() != UserStatus.ACTIVE &#124;&#124; user.getSessionVersion() != principal.getUser().getSessionVersion()) → dừng bằng ngoại lệ` · `(request.getOldPassword().equals(request.getNewPassword())) → dừng bằng ngoại lệ` · `AppException, BadRequestException` |

## [src/main/java/org/hlrcs/service/impl/DisabledPhoneOtpProvider.java](../../src/main/java/org/hlrcs/service/impl/DisabledPhoneOtpProvider.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H09231 DisabledPhoneOtpProvider.send](../../src/main/java/org/hlrcs/service/impl/DisabledPhoneOtpProvider.java#L26) | — | `phone · String` | `SentOtp` | — | — | `AppException` |
| [H09232 DisabledPhoneOtpProvider.check](../../src/main/java/org/hlrcs/service/impl/DisabledPhoneOtpProvider.java#L34) | — | `reference · String` · `code · String` | `boolean` | — | — | — |

## [src/main/java/org/hlrcs/service/impl/EsmsPhoneOtpProvider.java](../../src/main/java/org/hlrcs/service/impl/EsmsPhoneOtpProvider.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H09233 EsmsPhoneOtpProvider.EsmsPhoneOtpProvider](../../src/main/java/org/hlrcs/service/impl/EsmsPhoneOtpProvider.java#L38) | — | `template · String @Value("${app.phone-otp.esms.template:Ma xac nhan cua ban la {code}}")` · `inviteBrandname · String @Value("${app.contract-signing.esms-brandname:}")` · `encoder · PasswordEncoder` · `sms · EsmsSmsClient` | — | — | — | — |
| [H09234 EsmsPhoneOtpProvider.send](../../src/main/java/org/hlrcs/service/impl/EsmsPhoneOtpProvider.java#L55) | [H10488 EsmsPhoneOtpProviderTests.postsRealDeliveryContractAndStoresOnlyHash](../../src/test/java/org/hlrcs/service/impl/EsmsPhoneOtpProviderTests.java#L44)<br>[H10489 EsmsPhoneOtpProviderTests.providerErrorsAndMalformedAcknowledgementsNeverCreateChallenge](../../src/test/java/org/hlrcs/service/impl/EsmsPhoneOtpProviderTests.java#L56) | `phone · String` | `SentOtp` | [H07958 EsmsSmsClient.send](../../src/main/java/org/hlrcs/service/EsmsSmsClient.java#L73)<br>[H07960 EsmsSmsClient.send](../../src/main/java/org/hlrcs/service/EsmsSmsClient.java#L101) | — | `(!template.contains(…) &#124;&#124; template.indexOf(…) != template.lastIndexOf(…)) → dừng bằng ngoại lệ` · `AppException` |
| [H09235 EsmsPhoneOtpProvider.sendMessage](../../src/main/java/org/hlrcs/service/impl/EsmsPhoneOtpProvider.java#L70) | — | `phone · String` · `content · String` | `String` | [H07958 EsmsSmsClient.send](../../src/main/java/org/hlrcs/service/EsmsSmsClient.java#L73)<br>[H07960 EsmsSmsClient.send](../../src/main/java/org/hlrcs/service/EsmsSmsClient.java#L101) | — | — |
| [H09236 EsmsPhoneOtpProvider.sendInvitation](../../src/main/java/org/hlrcs/service/impl/EsmsPhoneOtpProvider.java#L81) | [H10491 EsmsPhoneOtpProviderTests.usesAnApprovedInvitationBrandAndDoesNotSendLinksWithTheDemoBrand](../../src/test/java/org/hlrcs/service/impl/EsmsPhoneOtpProviderTests.java#L75) | `phone · String` · `content · String` | `String` | [H07959 EsmsSmsClient.sendInvitation](../../src/main/java/org/hlrcs/service/EsmsSmsClient.java#L85) | — | — |
| [H09237 EsmsPhoneOtpProvider.check](../../src/main/java/org/hlrcs/service/impl/EsmsPhoneOtpProvider.java#L93) | [H10488 EsmsPhoneOtpProviderTests.postsRealDeliveryContractAndStoresOnlyHash](../../src/test/java/org/hlrcs/service/impl/EsmsPhoneOtpProviderTests.java#L44) | `reference · String` · `code · String` | `boolean` | — | — | — |

## [src/main/java/org/hlrcs/service/impl/TwilioPhoneOtpProvider.java](../../src/main/java/org/hlrcs/service/impl/TwilioPhoneOtpProvider.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H09238 TwilioPhoneOtpProvider.TwilioPhoneOtpProvider](../../src/main/java/org/hlrcs/service/impl/TwilioPhoneOtpProvider.java#L34) | — | `account · String @Value("${app.phone-otp.twilio.account-sid:}")` · `token · String @Value("${app.phone-otp.twilio.auth-token:}")` · `service · String @Value("${app.phone-otp.twilio.service-sid:}")` · `messagingService · String @Value("${app.phone-otp.twilio.messaging-service-sid:}")` · `json · ObjectMapper` | — | — | — | — |
| [H09239 TwilioPhoneOtpProvider.post](../../src/main/java/org/hlrcs/service/impl/TwilioPhoneOtpProvider.java#L48) | [H09239 TwilioPhoneOtpProvider.post](../../src/main/java/org/hlrcs/service/impl/TwilioPhoneOtpProvider.java#L48)<br>[H09241 TwilioPhoneOtpProvider.send](../../src/main/java/org/hlrcs/service/impl/TwilioPhoneOtpProvider.java#L84)<br>[H09242 TwilioPhoneOtpProvider.check](../../src/main/java/org/hlrcs/service/impl/TwilioPhoneOtpProvider.java#L96)<br>[H09243 TwilioPhoneOtpProvider.sendMessage](../../src/main/java/org/hlrcs/service/impl/TwilioPhoneOtpProvider.java#L108) | `resource · String` · `body · String` · `checking · boolean` | `tools.jackson.databind.JsonNode` | [H09239 TwilioPhoneOtpProvider.post](../../src/main/java/org/hlrcs/service/impl/TwilioPhoneOtpProvider.java#L48)<br>[H09240 TwilioPhoneOtpProvider.post](../../src/main/java/org/hlrcs/service/impl/TwilioPhoneOtpProvider.java#L62) | — | `(!account.matches(…) &#124;&#124; token.isBlank() &#124;&#124; !service.matches(…)) → dừng bằng ngoại lệ` · `AppException` |
| [H09240 TwilioPhoneOtpProvider.post](../../src/main/java/org/hlrcs/service/impl/TwilioPhoneOtpProvider.java#L62) | [H09239 TwilioPhoneOtpProvider.post](../../src/main/java/org/hlrcs/service/impl/TwilioPhoneOtpProvider.java#L48)<br>[H09241 TwilioPhoneOtpProvider.send](../../src/main/java/org/hlrcs/service/impl/TwilioPhoneOtpProvider.java#L84)<br>[H09242 TwilioPhoneOtpProvider.check](../../src/main/java/org/hlrcs/service/impl/TwilioPhoneOtpProvider.java#L96)<br>[H09243 TwilioPhoneOtpProvider.sendMessage](../../src/main/java/org/hlrcs/service/impl/TwilioPhoneOtpProvider.java#L108) | `endpoint · URI` · `body · String` · `checking · boolean` | `tools.jackson.databind.JsonNode` | — | — | `(checking && response.statusCode() == 404) → trả về sớm` · `(response.statusCode() == 429) → dừng bằng ngoại lệ` · `(response.statusCode() < 200 &#124;&#124; response.statusCode() >= 300) → dừng bằng ngoại lệ` · `AppException` |
| [H09241 TwilioPhoneOtpProvider.send](../../src/main/java/org/hlrcs/service/impl/TwilioPhoneOtpProvider.java#L84) | — | `phone · String` | `SentOtp` | [H09239 TwilioPhoneOtpProvider.post](../../src/main/java/org/hlrcs/service/impl/TwilioPhoneOtpProvider.java#L48)<br>[H09240 TwilioPhoneOtpProvider.post](../../src/main/java/org/hlrcs/service/impl/TwilioPhoneOtpProvider.java#L62) | — | `(!….equals(result.path(…).asString()) &#124;&#124; !sid.matches(…)) → dừng bằng ngoại lệ` · `AppException` |
| [H09242 TwilioPhoneOtpProvider.check](../../src/main/java/org/hlrcs/service/impl/TwilioPhoneOtpProvider.java#L96) | — | `sid · String` · `code · String` | `boolean` | [H09239 TwilioPhoneOtpProvider.post](../../src/main/java/org/hlrcs/service/impl/TwilioPhoneOtpProvider.java#L48)<br>[H09240 TwilioPhoneOtpProvider.post](../../src/main/java/org/hlrcs/service/impl/TwilioPhoneOtpProvider.java#L62) | — | — |
| [H09243 TwilioPhoneOtpProvider.sendMessage](../../src/main/java/org/hlrcs/service/impl/TwilioPhoneOtpProvider.java#L108) | — | `phone · String` · `content · String` | `String` | [H09239 TwilioPhoneOtpProvider.post](../../src/main/java/org/hlrcs/service/impl/TwilioPhoneOtpProvider.java#L48)<br>[H09240 TwilioPhoneOtpProvider.post](../../src/main/java/org/hlrcs/service/impl/TwilioPhoneOtpProvider.java#L62) | — | `(!account.matches(…) &#124;&#124; token.isBlank() &#124;&#124; !messagingService.matches(…)) → dừng bằng ngoại lệ` · `(!sid.matches(…) &#124;&#124; !java.util.Set.of(…, …, …, …, …).contains(result.path(…).asString(…))) → dừng bằng ngoại lệ` · `AppException` |

## [src/test/java/org/hlrcs/GoogleAuthTests.java](../../src/test/java/org/hlrcs/GoogleAuthTests.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H09598 GoogleAuthTests.setUp](../../src/test/java/org/hlrcs/GoogleAuthTests.java#L68) | — | — | `void` | — | — | — |
| [H09599 GoogleAuthTests.createsUserWithDefaultRoleAndReusesGoogleSubject](../../src/test/java/org/hlrcs/GoogleAuthTests.java#L78) | — | — | `void` | [H09603 GoogleAuthTests.googleLogin](../../src/test/java/org/hlrcs/GoogleAuthTests.java#L179)<br>[H09604 GoogleAuthTests.token](../../src/test/java/org/hlrcs/GoogleAuthTests.java#L190)<br>[H09605 GoogleAuthTests.token](../../src/test/java/org/hlrcs/GoogleAuthTests.java#L200)<br>[H07394 UserRepository.findByGoogleSubject](../../src/main/java/org/hlrcs/repository/UserRepository.java#L77) | `users` | — |
| [H09600 GoogleAuthTests.rejectsUnlinkedEmailAndInactiveAccount](../../src/test/java/org/hlrcs/GoogleAuthTests.java#L105) | — | — | `void` | [H09604 GoogleAuthTests.token](../../src/test/java/org/hlrcs/GoogleAuthTests.java#L190)<br>[H09605 GoogleAuthTests.token](../../src/test/java/org/hlrcs/GoogleAuthTests.java#L200)<br>[H09603 GoogleAuthTests.googleLogin](../../src/test/java/org/hlrcs/GoogleAuthTests.java#L179) | `users` | — |
| [H09601 GoogleAuthTests.rejectsForgedAndInvalidCredentials](../../src/test/java/org/hlrcs/GoogleAuthTests.java#L120) | — | — | `void` | [H09603 GoogleAuthTests.googleLogin](../../src/test/java/org/hlrcs/GoogleAuthTests.java#L179)<br>[H09604 GoogleAuthTests.token](../../src/test/java/org/hlrcs/GoogleAuthTests.java#L190)<br>[H09605 GoogleAuthTests.token](../../src/test/java/org/hlrcs/GoogleAuthTests.java#L200)<br>[H07400 UserRepository.existsByEmail](../../src/main/java/org/hlrcs/repository/UserRepository.java#L125) | `users` | — |
| [H09602 GoogleAuthTests.expoBrowserHandoffChecksSignedNonceAndCreatesSessionOnlyAtRedemption](../../src/test/java/org/hlrcs/GoogleAuthTests.java#L138) | — | — | `void` | [H09604 GoogleAuthTests.token](../../src/test/java/org/hlrcs/GoogleAuthTests.java#L190)<br>[H09605 GoogleAuthTests.token](../../src/test/java/org/hlrcs/GoogleAuthTests.java#L200)<br>[H07400 UserRepository.existsByEmail](../../src/main/java/org/hlrcs/repository/UserRepository.java#L125) | `users` | — |
| [H09603 GoogleAuthTests.googleLogin](../../src/test/java/org/hlrcs/GoogleAuthTests.java#L179) | [H09599 GoogleAuthTests.createsUserWithDefaultRoleAndReusesGoogleSubject](../../src/test/java/org/hlrcs/GoogleAuthTests.java#L78)<br>[H09600 GoogleAuthTests.rejectsUnlinkedEmailAndInactiveAccount](../../src/test/java/org/hlrcs/GoogleAuthTests.java#L105)<br>[H09601 GoogleAuthTests.rejectsForgedAndInvalidCredentials](../../src/test/java/org/hlrcs/GoogleAuthTests.java#L120) | `idToken · String` | `org.springframework.test.web.servlet.ResultActions` | — | — | — |
| [H09604 GoogleAuthTests.token](../../src/test/java/org/hlrcs/GoogleAuthTests.java#L190) | [H09599 GoogleAuthTests.createsUserWithDefaultRoleAndReusesGoogleSubject](../../src/test/java/org/hlrcs/GoogleAuthTests.java#L78)<br>[H09600 GoogleAuthTests.rejectsUnlinkedEmailAndInactiveAccount](../../src/test/java/org/hlrcs/GoogleAuthTests.java#L105)<br>[H09601 GoogleAuthTests.rejectsForgedAndInvalidCredentials](../../src/test/java/org/hlrcs/GoogleAuthTests.java#L120)<br>[H09602 GoogleAuthTests.expoBrowserHandoffChecksSignedNonceAndCreatesSessionOnlyAtRedemption](../../src/test/java/org/hlrcs/GoogleAuthTests.java#L138)<br>[H09604 GoogleAuthTests.token](../../src/test/java/org/hlrcs/GoogleAuthTests.java#L190) | `email · String` · `audience · String` · `verified · boolean` · `expiresInSeconds · long` | `String` | [H09604 GoogleAuthTests.token](../../src/test/java/org/hlrcs/GoogleAuthTests.java#L190)<br>[H09605 GoogleAuthTests.token](../../src/test/java/org/hlrcs/GoogleAuthTests.java#L200) | — | — |
| [H09605 GoogleAuthTests.token](../../src/test/java/org/hlrcs/GoogleAuthTests.java#L200) | [H09599 GoogleAuthTests.createsUserWithDefaultRoleAndReusesGoogleSubject](../../src/test/java/org/hlrcs/GoogleAuthTests.java#L78)<br>[H09600 GoogleAuthTests.rejectsUnlinkedEmailAndInactiveAccount](../../src/test/java/org/hlrcs/GoogleAuthTests.java#L105)<br>[H09601 GoogleAuthTests.rejectsForgedAndInvalidCredentials](../../src/test/java/org/hlrcs/GoogleAuthTests.java#L120)<br>[H09602 GoogleAuthTests.expoBrowserHandoffChecksSignedNonceAndCreatesSessionOnlyAtRedemption](../../src/test/java/org/hlrcs/GoogleAuthTests.java#L138)<br>[H09604 GoogleAuthTests.token](../../src/test/java/org/hlrcs/GoogleAuthTests.java#L190) | `email · String` · `audience · String` · `verified · boolean` · `expiresInSeconds · long` · `nonce · String` | `String` | — | — | — |

## [src/test/java/org/hlrcs/PasswordRecoveryTests.java](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H09819 PasswordRecoveryTests.setup](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L65) | — | — | `void` | [H07398 UserRepository.findByPhoneNumberIn](../../src/main/java/org/hlrcs/repository/UserRepository.java#L109)<br>[H09821 PasswordRecoveryTests.code](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L98) | `password_reset_challenges` · `users` | — |
| [H09820 PasswordRecoveryTests.stop](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L91) | — | — | `void` | — | — | — |
| [H09821 PasswordRecoveryTests.code](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L98) | [H09819 PasswordRecoveryTests.setup](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L65) | `text · String` | `String` | — | — | — |
| [H09822 PasswordRecoveryTests.postOk](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L105) | [H09823 PasswordRecoveryTests.login](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L114)<br>[H09824 PasswordRecoveryTests.proof](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L121)<br>[H09826 PasswordRecoveryTests.confirm](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L134)<br>[H09828 PasswordRecoveryTests.emailResetConsumesProofAndRevokesOldJwtAndPassword](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L143)<br>[H09829 PasswordRecoveryTests.verifiedPhoneUsesRealEsmsAdapterAgainstLocalHttpStandIn](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L157)<br>[H09830 PasswordRecoveryTests.otpAttemptsCommitAndLockAtFive](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L164)<br>[H09831 PasswordRecoveryTests.expiredCodesAndExpiredProofCannotChangePassword](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L173)<br>[H09832 PasswordRecoveryTests.resendInvalidatesPreviousProofAndEnforcesCooldownAndDailyLimit](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L183)<br>[H09833 PasswordRecoveryTests.unknownInactiveAndUnverifiedPhonesDoNotReceiveCodes](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L192)<br>[H09836 PasswordRecoveryTests.passwordPolicyAndSamePasswordLeaveProofUsable](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L215)<br>[H09837 PasswordRecoveryTests.normalProfileChangeRevokesSessionsAndPreviouslyIssuedResetProof](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L223)<br>[H09838 PasswordRecoveryTests.concurrentConfirmationHasExactlyOneWinner](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L230)<br>[H09842 PasswordRecoveryTests.legacyPhoneRegistrationWithoutVerificationTimestampCanRecoverUsingItsOriginalPhone](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L277) | `path · String` · `body · Object` | `String` | — | — | — |
| [H09823 PasswordRecoveryTests.login](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L114) | [H09828 PasswordRecoveryTests.emailResetConsumesProofAndRevokesOldJwtAndPassword](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L143)<br>[H09834 PasswordRecoveryTests.profileOtpCannotTargetAnotherAccountAndRequiresAuthentication](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L202)<br>[H09837 PasswordRecoveryTests.normalProfileChangeRevokesSessionsAndPreviouslyIssuedResetProof](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L223)<br>[H09839 PasswordRecoveryTests.authenticatedOtpFlowKeepsGoogleLinkAndRevokesTheCurrentSession](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L249) | — | `String` | [H09822 PasswordRecoveryTests.postOk](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L105) | — | — |
| [H09824 PasswordRecoveryTests.proof](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L121) | [H09828 PasswordRecoveryTests.emailResetConsumesProofAndRevokesOldJwtAndPassword](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L143)<br>[H09829 PasswordRecoveryTests.verifiedPhoneUsesRealEsmsAdapterAgainstLocalHttpStandIn](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L157)<br>[H09831 PasswordRecoveryTests.expiredCodesAndExpiredProofCannotChangePassword](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L173)<br>[H09832 PasswordRecoveryTests.resendInvalidatesPreviousProofAndEnforcesCooldownAndDailyLimit](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L183)<br>[H09836 PasswordRecoveryTests.passwordPolicyAndSamePasswordLeaveProofUsable](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L215)<br>[H09837 PasswordRecoveryTests.normalProfileChangeRevokesSessionsAndPreviouslyIssuedResetProof](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L223)<br>[H09838 PasswordRecoveryTests.concurrentConfirmationHasExactlyOneWinner](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L230)<br>[H09842 PasswordRecoveryTests.legacyPhoneRegistrationWithoutVerificationTimestampCanRecoverUsingItsOriginalPhone](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L277) | `destination · String` · `code · String` | `String` | [H09822 PasswordRecoveryTests.postOk](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L105) | — | — |
| [H09825 PasswordRecoveryTests.challenge](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L128) | [H09827 PasswordRecoveryTests.waitResend](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L140)<br>[H09828 PasswordRecoveryTests.emailResetConsumesProofAndRevokesOldJwtAndPassword](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L143)<br>[H09830 PasswordRecoveryTests.otpAttemptsCommitAndLockAtFive](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L164)<br>[H09831 PasswordRecoveryTests.expiredCodesAndExpiredProofCannotChangePassword](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L173)<br>[H09832 PasswordRecoveryTests.resendInvalidatesPreviousProofAndEnforcesCooldownAndDailyLimit](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L183) | — | `PasswordResetChallenge` | — | `password_reset_challenges` | — |
| [H09826 PasswordRecoveryTests.confirm](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L134) | [H09828 PasswordRecoveryTests.emailResetConsumesProofAndRevokesOldJwtAndPassword](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L143)<br>[H09829 PasswordRecoveryTests.verifiedPhoneUsesRealEsmsAdapterAgainstLocalHttpStandIn](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L157)<br>[H09836 PasswordRecoveryTests.passwordPolicyAndSamePasswordLeaveProofUsable](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L215)<br>[H09842 PasswordRecoveryTests.legacyPhoneRegistrationWithoutVerificationTimestampCanRecoverUsingItsOriginalPhone](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L277) | `identifier · String` · `token · String` · `password · String` | `void` | [H09822 PasswordRecoveryTests.postOk](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L105) | — | — |
| [H09827 PasswordRecoveryTests.waitResend](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L140) | [H09831 PasswordRecoveryTests.expiredCodesAndExpiredProofCannotChangePassword](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L173)<br>[H09832 PasswordRecoveryTests.resendInvalidatesPreviousProofAndEnforcesCooldownAndDailyLimit](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L183) | — | `void` | [H09825 PasswordRecoveryTests.challenge](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L128) | `password_reset_challenges` | — |
| [H09828 PasswordRecoveryTests.emailResetConsumesProofAndRevokesOldJwtAndPassword](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L143) | — | — | `void` | [H09823 PasswordRecoveryTests.login](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L114)<br>[H09822 PasswordRecoveryTests.postOk](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L105)<br>[H09825 PasswordRecoveryTests.challenge](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L128)<br>[H09824 PasswordRecoveryTests.proof](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L121)<br>[H09826 PasswordRecoveryTests.confirm](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L134) | `users` | — |
| [H09829 PasswordRecoveryTests.verifiedPhoneUsesRealEsmsAdapterAgainstLocalHttpStandIn](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L157) | — | — | `void` | [H09822 PasswordRecoveryTests.postOk](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L105)<br>[H09826 PasswordRecoveryTests.confirm](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L134)<br>[H09824 PasswordRecoveryTests.proof](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L121) | — | — |
| [H09830 PasswordRecoveryTests.otpAttemptsCommitAndLockAtFive](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L164) | — | — | `void` | [H09822 PasswordRecoveryTests.postOk](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L105)<br>[H09825 PasswordRecoveryTests.challenge](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L128) | — | — |
| [H09831 PasswordRecoveryTests.expiredCodesAndExpiredProofCannotChangePassword](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L173) | — | — | `void` | [H09822 PasswordRecoveryTests.postOk](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L105)<br>[H09825 PasswordRecoveryTests.challenge](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L128)<br>[H09827 PasswordRecoveryTests.waitResend](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L140)<br>[H09824 PasswordRecoveryTests.proof](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L121) | `password_reset_challenges` · `users` | — |
| [H09832 PasswordRecoveryTests.resendInvalidatesPreviousProofAndEnforcesCooldownAndDailyLimit](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L183) | — | — | `void` | [H09822 PasswordRecoveryTests.postOk](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L105)<br>[H09824 PasswordRecoveryTests.proof](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L121)<br>[H09827 PasswordRecoveryTests.waitResend](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L140)<br>[H09825 PasswordRecoveryTests.challenge](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L128) | `password_reset_challenges` | — |
| [H09833 PasswordRecoveryTests.unknownInactiveAndUnverifiedPhonesDoNotReceiveCodes](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L192) | — | — | `void` | [H09822 PasswordRecoveryTests.postOk](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L105) | `users` | — |
| [H09834 PasswordRecoveryTests.profileOtpCannotTargetAnotherAccountAndRequiresAuthentication](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L202) | — | — | `void` | [H09823 PasswordRecoveryTests.login](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L114) | — | — |
| [H09835 PasswordRecoveryTests.smsFailureRollsBackChallengeWithoutAutomaticRetry](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L209) | — | — | `void` | — | `password_reset_challenges` | — |
| [H09836 PasswordRecoveryTests.passwordPolicyAndSamePasswordLeaveProofUsable](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L215) | — | — | `void` | [H09822 PasswordRecoveryTests.postOk](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L105)<br>[H09824 PasswordRecoveryTests.proof](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L121)<br>[H09826 PasswordRecoveryTests.confirm](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L134) | — | — |
| [H09837 PasswordRecoveryTests.normalProfileChangeRevokesSessionsAndPreviouslyIssuedResetProof](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L223) | — | — | `void` | [H09823 PasswordRecoveryTests.login](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L114)<br>[H09822 PasswordRecoveryTests.postOk](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L105)<br>[H09824 PasswordRecoveryTests.proof](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L121) | — | — |
| [H09838 PasswordRecoveryTests.concurrentConfirmationHasExactlyOneWinner](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L230) | — | — | `void` | [H09822 PasswordRecoveryTests.postOk](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L105)<br>[H09824 PasswordRecoveryTests.proof](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L121) | `users` | — |
| [H09839 PasswordRecoveryTests.authenticatedOtpFlowKeepsGoogleLinkAndRevokesTheCurrentSession](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L249) | — | — | `void` | [H09823 PasswordRecoveryTests.login](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L114) | `users` | — |
| [H09840 PasswordRecoveryTests.emailDeliveryFailureDoesNotCreateUsableProof](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L261) | — | — | `void` | — | `password_reset_challenges` | — |
| [H09841 PasswordRecoveryTests.malformedOtpProofAndOversizedPasswordAreRejectedBeforeEncoding](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L267) | — | — | `void` | — | `users` | — |
| [H09842 PasswordRecoveryTests.legacyPhoneRegistrationWithoutVerificationTimestampCanRecoverUsingItsOriginalPhone](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L277) | — | — | `void` | [H09822 PasswordRecoveryTests.postOk](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L105)<br>[H09826 PasswordRecoveryTests.confirm](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L134)<br>[H09824 PasswordRecoveryTests.proof](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L121) | `users` | — |
| [H09843 PasswordRecoveryTests.phoneRegistrationRecordsItsExistingOtpProofAsVerifiedPhoneMetadata](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L285) | — | — | `void` | [H07399 UserRepository.findByPhoneNumber](../../src/main/java/org/hlrcs/repository/UserRepository.java#L117) | `registration_otps` · `users` | — |

## [src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H09864 PropertyAssignmentSecurityTests.fixtures](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L58) | — | — | `void` | [H09865 PropertyAssignmentSecurityTests.account](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L75)<br>[H09867 PropertyAssignmentSecurityTests.registration](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L95)<br>[H09868 PropertyAssignmentSecurityTests.file](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L103)<br>[H07955 DevelopmentVerificationAssignments.apply](../../src/main/java/org/hlrcs/service/DevelopmentVerificationAssignments.java#L45) | `moderation_logs` · `property_submission_events` | — |
| [H09865 PropertyAssignmentSecurityTests.account](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L75) | [H09864 PropertyAssignmentSecurityTests.fixtures](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L58)<br>[H09883 PropertyAssignmentSecurityTests.provisioningRejectsConflictsAndStaleOverridesIsIdempotentAndDoesNotPublish](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L249) | `role · UserRole` | `User` | — | `users` | — |
| [H09866 PropertyAssignmentSecurityTests.fields](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L82) | [H09867 PropertyAssignmentSecurityTests.registration](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L95)<br>[H09878 PropertyAssignmentSecurityTests.applicantCannotMassAssignResponsibilityReviewerOrApproval](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L184)<br>[H09887 PropertyAssignmentSecurityTests.revocationDoesNotPreventOwnerSupplementButResubmissionDoesNotRestoreStaffAccess](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L305) | `name · String` | `Map<String, Object>` | — | — | — |
| [H09867 PropertyAssignmentSecurityTests.registration](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L95) | [H09864 PropertyAssignmentSecurityTests.fixtures](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L58)<br>[H09883 PropertyAssignmentSecurityTests.provisioningRejectsConflictsAndStaleOverridesIsIdempotentAndDoesNotPublish](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L249)<br>[H09889 PropertyAssignmentSecurityTests.staged](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L345) | `user · User` · `name · String` | `PropertyRegistration` | [H09866 PropertyAssignmentSecurityTests.fields](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L82) | `property_registrations` | — |
| [H09868 PropertyAssignmentSecurityTests.file](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L103) | [H09864 PropertyAssignmentSecurityTests.fixtures](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L58)<br>[H09889 PropertyAssignmentSecurityTests.staged](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L345) | `row · PropertyRegistration` · `type · String` · `mime · String` | `PropertyDocument` | — | `property_documents` | — |
| [H09869 PropertyAssignmentSecurityTests.uri](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L110) | [H09871 PropertyAssignmentSecurityTests.request](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L124)<br>[H09877 PropertyAssignmentSecurityTests.submitHost](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L171)<br>[H09887 PropertyAssignmentSecurityTests.revocationDoesNotPreventOwnerSupplementButResubmissionDoesNotRestoreStaffAccess](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L305) | `path · String` | `URI` | — | — | — |
| [H09870 PropertyAssignmentSecurityTests.path](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L117) | [H09873 PropertyAssignmentSecurityTests.review](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L142)<br>[H09878 PropertyAssignmentSecurityTests.applicantCannotMassAssignResponsibilityReviewerOrApproval](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L184)<br>[H09879 PropertyAssignmentSecurityTests.listDashboardHistoryAndCountsAreScopedInServerQueries](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L195)<br>[H09880 PropertyAssignmentSecurityTests.guestsMembersHostsAndUnassignedStaffCannotBypassPrivateEndpoints](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L208)<br>[H09881 PropertyAssignmentSecurityTests.transferRevocationInactiveAndRoleChangesEndPrivateAccess](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L228)<br>[H09882 PropertyAssignmentSecurityTests.staleAssignmentVersionEvenAfterReturnToSameStaffIsRejected](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L241)<br>[H09883 PropertyAssignmentSecurityTests.provisioningRejectsConflictsAndStaleOverridesIsIdempotentAndDoesNotPublish](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L249)<br>[H09884 PropertyAssignmentSecurityTests.assignmentAndReviewTransactionsRollbackStateAndAuditTogether](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L268)<br>[H09887 PropertyAssignmentSecurityTests.revocationDoesNotPreventOwnerSupplementButResubmissionDoesNotRestoreStaffAccess](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L305)<br>[H09888 PropertyAssignmentSecurityTests.onlyPublishedPropertiesExposePublicPhotosAndKeepPrivateDocumentsRestricted](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L320)<br>[H09894 PropertyAssignmentSecurityTests.adminMayReviewEverySubmissionStageButSelfApplicantRemainsBlocked](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L414)<br>[H09896 PropertyAssignmentSecurityTests.everyDecisionRejectsGuestOtherRolesUnassignedInactiveAndStaleVersionsWithoutWrites](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L438)<br>[H09897 PropertyAssignmentSecurityTests.unknownOrInconsistentTargetOwnershipFailsClosedForAllOutcomes](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L453)<br>[H09898 PropertyAssignmentSecurityTests.currentAccountPolicyAllowsAdminAndDualAuthorityWithoutChangingStaffScope](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L464) | `row · PropertyRegistration` | `String` | — | — | — |
| [H09871 PropertyAssignmentSecurityTests.request](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L124) | [H09872 PropertyAssignmentSecurityTests.get](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L135)<br>[H09873 PropertyAssignmentSecurityTests.review](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L142)<br>[H09878 PropertyAssignmentSecurityTests.applicantCannotMassAssignResponsibilityReviewerOrApproval](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L184)<br>[H09882 PropertyAssignmentSecurityTests.staleAssignmentVersionEvenAfterReturnToSameStaffIsRejected](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L241)<br>[H09887 PropertyAssignmentSecurityTests.revocationDoesNotPreventOwnerSupplementButResubmissionDoesNotRestoreStaffAccess](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L305)<br>[H09896 PropertyAssignmentSecurityTests.everyDecisionRejectsGuestOtherRolesUnassignedInactiveAndStaleVersionsWithoutWrites](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L438) | `user · User` · `method · String` · `path · String` · `payload · Object` | `HttpResponse<String>` | [H09869 PropertyAssignmentSecurityTests.uri](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L110)<br>[H07443 JwtTokenProvider.generateTokenFromUser](../../src/main/java/org/hlrcs/security/JwtTokenProvider.java#L59) | — | — |
| [H09872 PropertyAssignmentSecurityTests.get](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L135) | [H09878 PropertyAssignmentSecurityTests.applicantCannotMassAssignResponsibilityReviewerOrApproval](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L184)<br>[H09879 PropertyAssignmentSecurityTests.listDashboardHistoryAndCountsAreScopedInServerQueries](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L195)<br>[H09880 PropertyAssignmentSecurityTests.guestsMembersHostsAndUnassignedStaffCannotBypassPrivateEndpoints](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L208)<br>[H09881 PropertyAssignmentSecurityTests.transferRevocationInactiveAndRoleChangesEndPrivateAccess](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L228)<br>[H09883 PropertyAssignmentSecurityTests.provisioningRejectsConflictsAndStaleOverridesIsIdempotentAndDoesNotPublish](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L249)<br>[H09884 PropertyAssignmentSecurityTests.assignmentAndReviewTransactionsRollbackStateAndAuditTogether](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L268)<br>[H09887 PropertyAssignmentSecurityTests.revocationDoesNotPreventOwnerSupplementButResubmissionDoesNotRestoreStaffAccess](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L305)<br>[H09888 PropertyAssignmentSecurityTests.onlyPublishedPropertiesExposePublicPhotosAndKeepPrivateDocumentsRestricted](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L320)<br>[H09894 PropertyAssignmentSecurityTests.adminMayReviewEverySubmissionStageButSelfApplicantRemainsBlocked](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L414)<br>[H09897 PropertyAssignmentSecurityTests.unknownOrInconsistentTargetOwnershipFailsClosedForAllOutcomes](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L453) | `user · User` · `path · String` | `HttpResponse<String>` | [H09871 PropertyAssignmentSecurityTests.request](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L124) | — | — |
| [H09873 PropertyAssignmentSecurityTests.review](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L142) | [H09880 PropertyAssignmentSecurityTests.guestsMembersHostsAndUnassignedStaffCannotBypassPrivateEndpoints](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L208)<br>[H09881 PropertyAssignmentSecurityTests.transferRevocationInactiveAndRoleChangesEndPrivateAccess](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L228)<br>[H09882 PropertyAssignmentSecurityTests.staleAssignmentVersionEvenAfterReturnToSameStaffIsRejected](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L241)<br>[H09883 PropertyAssignmentSecurityTests.provisioningRejectsConflictsAndStaleOverridesIsIdempotentAndDoesNotPublish](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L249)<br>[H09885 PropertyAssignmentSecurityTests.concurrentTransferBeforeDecisionLockPreventsStaleReviewFromSaving](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L285)<br>[H09886 PropertyAssignmentSecurityTests.twoDecisionsCannotOverwriteEachOther](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L297)<br>[H09888 PropertyAssignmentSecurityTests.onlyPublishedPropertiesExposePublicPhotosAndKeepPrivateDocumentsRestricted](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L320)<br>[H09892 PropertyAssignmentSecurityTests.blockedUnchanged](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L395)<br>[H09893 PropertyAssignmentSecurityTests.allThreeDecisionsAllowOnlyIndependentAssignedStaffAcrossNewResubmissionAndChangeRequests](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L402)<br>[H09894 PropertyAssignmentSecurityTests.adminMayReviewEverySubmissionStageButSelfApplicantRemainsBlocked](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L414) | `user · User` · `row · PropertyRegistration` · `decision · String` · `version · long` | `HttpResponse<String>` | [H09871 PropertyAssignmentSecurityTests.request](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L124)<br>[H09870 PropertyAssignmentSecurityTests.path](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L117) | — | — |
| [H09874 PropertyAssignmentSecurityTests.ids](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L149) | [H09879 PropertyAssignmentSecurityTests.listDashboardHistoryAndCountsAreScopedInServerQueries](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L195)<br>[H09881 PropertyAssignmentSecurityTests.transferRevocationInactiveAndRoleChangesEndPrivateAccess](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L228) | `response · HttpResponse<String>` | `Set<Integer>` | — | — | — |
| [H09875 PropertyAssignmentSecurityTests.transition](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L155) | [H09881 PropertyAssignmentSecurityTests.transferRevocationInactiveAndRoleChangesEndPrivateAccess](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L228)<br>[H09882 PropertyAssignmentSecurityTests.staleAssignmentVersionEvenAfterReturnToSameStaffIsRejected](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L241)<br>[H09883 PropertyAssignmentSecurityTests.provisioningRejectsConflictsAndStaleOverridesIsIdempotentAndDoesNotPublish](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L249)<br>[H09884 PropertyAssignmentSecurityTests.assignmentAndReviewTransactionsRollbackStateAndAuditTogether](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L268)<br>[H09885 PropertyAssignmentSecurityTests.concurrentTransferBeforeDecisionLockPreventsStaleReviewFromSaving](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L285)<br>[H09887 PropertyAssignmentSecurityTests.revocationDoesNotPreventOwnerSupplementButResubmissionDoesNotRestoreStaffAccess](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L305)<br>[H09888 PropertyAssignmentSecurityTests.onlyPublishedPropertiesExposePublicPhotosAndKeepPrivateDocumentsRestricted](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L320)<br>[H09893 PropertyAssignmentSecurityTests.allThreeDecisionsAllowOnlyIndependentAssignedStaffAcrossNewResubmissionAndChangeRequests](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L402)<br>[H09894 PropertyAssignmentSecurityTests.adminMayReviewEverySubmissionStageButSelfApplicantRemainsBlocked](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L414) | `row · PropertyRegistration` · `version · long` · `oldStaff · Integer` · `newStaff · Integer` | `void` | [H07955 DevelopmentVerificationAssignments.apply](../../src/main/java/org/hlrcs/service/DevelopmentVerificationAssignments.java#L45) | — | — |
| [H09876 PropertyAssignmentSecurityTests.code](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L163) | [H09885 PropertyAssignmentSecurityTests.concurrentTransferBeforeDecisionLockPreventsStaleReviewFromSaving](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L285)<br>[H09886 PropertyAssignmentSecurityTests.twoDecisionsCannotOverwriteEachOther](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L297) | `call · Callable<HttpResponse<String>>` | `int` | — | — | `RuntimeException` |
| [H09877 PropertyAssignmentSecurityTests.submitHost](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L171) | [H09878 PropertyAssignmentSecurityTests.applicantCannotMassAssignResponsibilityReviewerOrApproval](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L184) | `details · Map<String, Object>` | `HttpResponse<String>` | [H09869 PropertyAssignmentSecurityTests.uri](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L110)<br>[H07443 JwtTokenProvider.generateTokenFromUser](../../src/main/java/org/hlrcs/security/JwtTokenProvider.java#L59) | — | — |
| [H09878 PropertyAssignmentSecurityTests.applicantCannotMassAssignResponsibilityReviewerOrApproval](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L184) | — | — | `void` | [H09866 PropertyAssignmentSecurityTests.fields](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L82)<br>[H09877 PropertyAssignmentSecurityTests.submitHost](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L171)<br>[H09872 PropertyAssignmentSecurityTests.get](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L135)<br>[H07147 PropertyRepository.existsByRegistration_RegistrationId](../../src/main/java/org/hlrcs/repository/PropertyRepository.java#L100)<br>[H09871 PropertyAssignmentSecurityTests.request](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L124)<br>[H09870 PropertyAssignmentSecurityTests.path](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L117) | `property_registrations` · `properties` | — |
| [H09879 PropertyAssignmentSecurityTests.listDashboardHistoryAndCountsAreScopedInServerQueries](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L195) | — | — | `void` | [H09874 PropertyAssignmentSecurityTests.ids](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L149)<br>[H09872 PropertyAssignmentSecurityTests.get](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L135)<br>[H09870 PropertyAssignmentSecurityTests.path](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L117) | — | — |
| [H09880 PropertyAssignmentSecurityTests.guestsMembersHostsAndUnassignedStaffCannotBypassPrivateEndpoints](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L208) | — | — | `void` | [H09872 PropertyAssignmentSecurityTests.get](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L135)<br>[H09870 PropertyAssignmentSecurityTests.path](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L117)<br>[H09873 PropertyAssignmentSecurityTests.review](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L142) | — | — |
| [H09881 PropertyAssignmentSecurityTests.transferRevocationInactiveAndRoleChangesEndPrivateAccess](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L228) | — | — | `void` | [H09875 PropertyAssignmentSecurityTests.transition](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L155)<br>[H09874 PropertyAssignmentSecurityTests.ids](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L149)<br>[H09872 PropertyAssignmentSecurityTests.get](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L135)<br>[H09870 PropertyAssignmentSecurityTests.path](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L117)<br>[H09873 PropertyAssignmentSecurityTests.review](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L142) | `users` | — |
| [H09882 PropertyAssignmentSecurityTests.staleAssignmentVersionEvenAfterReturnToSameStaffIsRejected](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L241) | — | — | `void` | [H09875 PropertyAssignmentSecurityTests.transition](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L155)<br>[H09873 PropertyAssignmentSecurityTests.review](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L142)<br>[H09871 PropertyAssignmentSecurityTests.request](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L124)<br>[H09870 PropertyAssignmentSecurityTests.path](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L117) | `moderation_logs` · `property_registrations` | — |
| [H09883 PropertyAssignmentSecurityTests.provisioningRejectsConflictsAndStaleOverridesIsIdempotentAndDoesNotPublish](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L249) | — | — | `void` | [H09875 PropertyAssignmentSecurityTests.transition](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L155)<br>[H09867 PropertyAssignmentSecurityTests.registration](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L95)<br>[H09872 PropertyAssignmentSecurityTests.get](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L135)<br>[H09870 PropertyAssignmentSecurityTests.path](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L117)<br>[H09873 PropertyAssignmentSecurityTests.review](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L142)<br>[H09865 PropertyAssignmentSecurityTests.account](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L75)<br>[H07147 PropertyRepository.existsByRegistration_RegistrationId](../../src/main/java/org/hlrcs/repository/PropertyRepository.java#L100)<br>[H07045 PropertyAssignmentEventRepository.findByRegistration_RegistrationIdOrderByAssignmentVersionAsc](../../src/main/java/org/hlrcs/repository/PropertyAssignmentEventRepository.java#L29) | `property_assignment_events` · `property_registrations` · `properties` · `users` | — |
| [H09884 PropertyAssignmentSecurityTests.assignmentAndReviewTransactionsRollbackStateAndAuditTogether](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L268) | — | — | `void` | [H09875 PropertyAssignmentSecurityTests.transition](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L155)<br>[H09872 PropertyAssignmentSecurityTests.get](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L135)<br>[H09870 PropertyAssignmentSecurityTests.path](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L117)<br>[H09071 StaffService.review](../../src/main/java/org/hlrcs/service/StaffService.java#L166)<br>[H09072 StaffService.review](../../src/main/java/org/hlrcs/service/StaffService.java#L180)<br>[H07147 PropertyRepository.existsByRegistration_RegistrationId](../../src/main/java/org/hlrcs/repository/PropertyRepository.java#L100) | `property_assignment_events` · `moderation_logs` · `properties` · `property_registrations` · `property_documents` | `IllegalStateException` |
| [H09885 PropertyAssignmentSecurityTests.concurrentTransferBeforeDecisionLockPreventsStaleReviewFromSaving](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L285) | — | — | `void` | [H09875 PropertyAssignmentSecurityTests.transition](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L155)<br>[H09876 PropertyAssignmentSecurityTests.code](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L163)<br>[H09873 PropertyAssignmentSecurityTests.review](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L142)<br>[H07147 PropertyRepository.existsByRegistration_RegistrationId](../../src/main/java/org/hlrcs/repository/PropertyRepository.java#L100) | `properties` · `property_registrations` | `(!commit.await(10, TimeUnit.SECONDS)) → dừng bằng ngoại lệ` · `IllegalStateException, RuntimeException` |
| [H09886 PropertyAssignmentSecurityTests.twoDecisionsCannotOverwriteEachOther](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L297) | — | — | `void` | [H07017 ModerationLogRepository.findByTargetTypeAndTargetIdOrderByCreatedAtDesc](../../src/main/java/org/hlrcs/repository/ModerationLogRepository.java#L38)<br>[H09876 PropertyAssignmentSecurityTests.code](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L163)<br>[H09873 PropertyAssignmentSecurityTests.review](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L142) | `moderation_logs` | — |
| [H09887 PropertyAssignmentSecurityTests.revocationDoesNotPreventOwnerSupplementButResubmissionDoesNotRestoreStaffAccess](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L305) | — | — | `void` | [H09871 PropertyAssignmentSecurityTests.request](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L124)<br>[H09870 PropertyAssignmentSecurityTests.path](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L117)<br>[H09875 PropertyAssignmentSecurityTests.transition](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L155)<br>[H09872 PropertyAssignmentSecurityTests.get](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L135)<br>[H09866 PropertyAssignmentSecurityTests.fields](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L82)<br>[H09869 PropertyAssignmentSecurityTests.uri](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L110)<br>[H07443 JwtTokenProvider.generateTokenFromUser](../../src/main/java/org/hlrcs/security/JwtTokenProvider.java#L59) | `property_registrations` | — |
| [H09888 PropertyAssignmentSecurityTests.onlyPublishedPropertiesExposePublicPhotosAndKeepPrivateDocumentsRestricted](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L320) | — | — | `void` | [H09873 PropertyAssignmentSecurityTests.review](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L142)<br>[H09872 PropertyAssignmentSecurityTests.get](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L135)<br>[H07141 PropertyRepository.findByRegistration_RegistrationId](../../src/main/java/org/hlrcs/repository/PropertyRepository.java#L68)<br>[H09875 PropertyAssignmentSecurityTests.transition](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L155)<br>[H09870 PropertyAssignmentSecurityTests.path](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L117) | `properties` · `room_types` · `rooms` | — |
| [H09889 PropertyAssignmentSecurityTests.staged](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L345) | [H09893 PropertyAssignmentSecurityTests.allThreeDecisionsAllowOnlyIndependentAssignedStaffAcrossNewResubmissionAndChangeRequests](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L402)<br>[H09894 PropertyAssignmentSecurityTests.adminMayReviewEverySubmissionStageButSelfApplicantRemainsBlocked](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L414)<br>[H09895 PropertyAssignmentSecurityTests.staffOwningTargetOrLinkedPropertyCannotApproveRejectOrRequestSupplement](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L431)<br>[H09897 PropertyAssignmentSecurityTests.unknownOrInconsistentTargetOwnershipFailsClosedForAllOutcomes](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L453)<br>[H09898 PropertyAssignmentSecurityTests.currentAccountPolicyAllowsAdminAndDualAuthorityWithoutChangingStaffScope](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L464) | `stage · String` · `applicant · User` | `PropertyRegistration` | [H09867 PropertyAssignmentSecurityTests.registration](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L95)<br>[H09868 PropertyAssignmentSecurityTests.file](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L103) | `property_submission_events` · `property_registrations` · `properties` | — |
| [H09890 PropertyAssignmentSecurityTests.legacyAssignment](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L364) | [H09895 PropertyAssignmentSecurityTests.staffOwningTargetOrLinkedPropertyCannotApproveRejectOrRequestSupplement](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L431)<br>[H09897 PropertyAssignmentSecurityTests.unknownOrInconsistentTargetOwnershipFailsClosedForAllOutcomes](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L453) | `row · PropertyRegistration` · `assigned · User` | `void` | — | `property_registrations` | — |
| [H09891 PropertyAssignmentSecurityTests.businessSnapshot](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L373) | [H09892 PropertyAssignmentSecurityTests.blockedUnchanged](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L395)<br>[H09896 PropertyAssignmentSecurityTests.everyDecisionRejectsGuestOtherRolesUnassignedInactiveAndStaleVersionsWithoutWrites](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L438) | — | `String` | — | — | — |
| [H09892 PropertyAssignmentSecurityTests.blockedUnchanged](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L395) | [H09893 PropertyAssignmentSecurityTests.allThreeDecisionsAllowOnlyIndependentAssignedStaffAcrossNewResubmissionAndChangeRequests](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L402)<br>[H09894 PropertyAssignmentSecurityTests.adminMayReviewEverySubmissionStageButSelfApplicantRemainsBlocked](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L414)<br>[H09895 PropertyAssignmentSecurityTests.staffOwningTargetOrLinkedPropertyCannotApproveRejectOrRequestSupplement](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L431)<br>[H09896 PropertyAssignmentSecurityTests.everyDecisionRejectsGuestOtherRolesUnassignedInactiveAndStaleVersionsWithoutWrites](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L438)<br>[H09897 PropertyAssignmentSecurityTests.unknownOrInconsistentTargetOwnershipFailsClosedForAllOutcomes](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L453) | `actor · User` · `row · PropertyRegistration` · `decision · String` · `version · long` · `expected · int` | `void` | [H09891 PropertyAssignmentSecurityTests.businessSnapshot](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L373)<br>[H09873 PropertyAssignmentSecurityTests.review](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L142) | — | — |
| [H09893 PropertyAssignmentSecurityTests.allThreeDecisionsAllowOnlyIndependentAssignedStaffAcrossNewResubmissionAndChangeRequests](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L402) | — | — | `void` | [H09889 PropertyAssignmentSecurityTests.staged](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L345)<br>[H09875 PropertyAssignmentSecurityTests.transition](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L155)<br>[H09873 PropertyAssignmentSecurityTests.review](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L142)<br>[H07017 ModerationLogRepository.findByTargetTypeAndTargetIdOrderByCreatedAtDesc](../../src/main/java/org/hlrcs/repository/ModerationLogRepository.java#L38)<br>[H09892 PropertyAssignmentSecurityTests.blockedUnchanged](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L395) | `property_registrations` · `moderation_logs` | — |
| [H09894 PropertyAssignmentSecurityTests.adminMayReviewEverySubmissionStageButSelfApplicantRemainsBlocked](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L414) | — | — | `void` | [H09889 PropertyAssignmentSecurityTests.staged](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L345)<br>[H09892 PropertyAssignmentSecurityTests.blockedUnchanged](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L395)<br>[H09875 PropertyAssignmentSecurityTests.transition](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L155)<br>[H09872 PropertyAssignmentSecurityTests.get](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L135)<br>[H09870 PropertyAssignmentSecurityTests.path](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L117)<br>[H09873 PropertyAssignmentSecurityTests.review](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L142) | — | — |
| [H09895 PropertyAssignmentSecurityTests.staffOwningTargetOrLinkedPropertyCannotApproveRejectOrRequestSupplement](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L431) | — | — | `void` | [H09889 PropertyAssignmentSecurityTests.staged](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L345)<br>[H09890 PropertyAssignmentSecurityTests.legacyAssignment](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L364)<br>[H09892 PropertyAssignmentSecurityTests.blockedUnchanged](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L395) | `properties` | — |
| [H09896 PropertyAssignmentSecurityTests.everyDecisionRejectsGuestOtherRolesUnassignedInactiveAndStaleVersionsWithoutWrites](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L438) | — | — | `void` | [H09892 PropertyAssignmentSecurityTests.blockedUnchanged](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L395)<br>[H09891 PropertyAssignmentSecurityTests.businessSnapshot](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L373)<br>[H09871 PropertyAssignmentSecurityTests.request](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L124)<br>[H09870 PropertyAssignmentSecurityTests.path](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L117) | `users` | — |
| [H09897 PropertyAssignmentSecurityTests.unknownOrInconsistentTargetOwnershipFailsClosedForAllOutcomes](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L453) | — | — | `void` | [H09889 PropertyAssignmentSecurityTests.staged](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L345)<br>[H09890 PropertyAssignmentSecurityTests.legacyAssignment](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L364)<br>[H09872 PropertyAssignmentSecurityTests.get](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L135)<br>[H09870 PropertyAssignmentSecurityTests.path](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L117)<br>[H09892 PropertyAssignmentSecurityTests.blockedUnchanged](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L395) | `properties` | — |
| [H09898 PropertyAssignmentSecurityTests.currentAccountPolicyAllowsAdminAndDualAuthorityWithoutChangingStaffScope](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L464) | — | — | `void` | [H09870 PropertyAssignmentSecurityTests.path](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L117)<br>[H09889 PropertyAssignmentSecurityTests.staged](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L345)<br>[H09071 StaffService.review](../../src/main/java/org/hlrcs/service/StaffService.java#L166)<br>[H09072 StaffService.review](../../src/main/java/org/hlrcs/service/StaffService.java#L180) | — | — |

## [src/test/java/org/hlrcs/service/impl/EsmsPhoneOtpProviderTests.java](../../src/test/java/org/hlrcs/service/impl/EsmsPhoneOtpProviderTests.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H10486 EsmsPhoneOtpProviderTests.start](../../src/test/java/org/hlrcs/service/impl/EsmsPhoneOtpProviderTests.java#L29) | — | — | `void` | — | — | — |
| [H10487 EsmsPhoneOtpProviderTests.close](../../src/test/java/org/hlrcs/service/impl/EsmsPhoneOtpProviderTests.java#L42) | — | — | `void` | — | — | — |
| [H10488 EsmsPhoneOtpProviderTests.postsRealDeliveryContractAndStoresOnlyHash](../../src/test/java/org/hlrcs/service/impl/EsmsPhoneOtpProviderTests.java#L44) | — | — | `void` | [H09234 EsmsPhoneOtpProvider.send](../../src/main/java/org/hlrcs/service/impl/EsmsPhoneOtpProvider.java#L55)<br>[H09237 EsmsPhoneOtpProvider.check](../../src/main/java/org/hlrcs/service/impl/EsmsPhoneOtpProvider.java#L93) | — | — |
| [H10489 EsmsPhoneOtpProviderTests.providerErrorsAndMalformedAcknowledgementsNeverCreateChallenge](../../src/test/java/org/hlrcs/service/impl/EsmsPhoneOtpProviderTests.java#L56) | — | — | `void` | [H09234 EsmsPhoneOtpProvider.send](../../src/main/java/org/hlrcs/service/impl/EsmsPhoneOtpProvider.java#L55) | — | — |
| [H10490 EsmsPhoneOtpProviderTests.missingCredentialsFailBeforeNetworkCall](../../src/test/java/org/hlrcs/service/impl/EsmsPhoneOtpProviderTests.java#L68) | — | — | `void` | — | — | — |
| [H10491 EsmsPhoneOtpProviderTests.usesAnApprovedInvitationBrandAndDoesNotSendLinksWithTheDemoBrand](../../src/test/java/org/hlrcs/service/impl/EsmsPhoneOtpProviderTests.java#L75) | — | — | `void` | [H09236 EsmsPhoneOtpProvider.sendInvitation](../../src/main/java/org/hlrcs/service/impl/EsmsPhoneOtpProvider.java#L81) | — | — |
| [H10492 EsmsPhoneOtpProviderTests.springSelectsExactlyOneProviderAndPreservesOtpPlaceholder](../../src/test/java/org/hlrcs/service/impl/EsmsPhoneOtpProviderTests.java#L88) | — | — | `void` | — | — | — |

## Nhánh if và lệnh trong thân hàm

Mở dòng nguồn để xem đủ hai vế nếu biểu thức bị rút gọn. Mỗi dòng chỉ gắn vào hàm bao gần nhất tìm được.

| Mã | Hàm | Biểu thức điều kiện | Nhánh đầu | Có nhánh thay thế |
| --- | --- | --- | --- | --- |
| [I00001](../../frontend/reference/auth/js/app.js#L66) | `H00046` | `raw` | `BlockStatement` | Không |
| [I00002](../../frontend/reference/auth/js/app.js#L68) | `H00046` | `Array.isArray(stored) && stored.length > 0` | `BlockStatement` | Không |
| [I00003](../../frontend/reference/auth/js/app.js#L72) | `H00046` | `idx > -1` | `BlockStatement` | Có |
| [I00004](../../frontend/reference/auth/js/app.js#L133) | `H00047` | `errorEl` | `BlockStatement` | Không |
| [I00005](../../frontend/reference/auth/js/app.js#L137) | `H00047` | `inputEl` | `BlockStatement` | Không |
| [I00006](../../frontend/reference/auth/js/app.js#L138) | `H00047` | `text` | `BlockStatement` | Có |
| [I00007](../../frontend/reference/auth/js/app.js#L154) | `H00048` | `!text` | `BlockStatement` | Không |
| [I00008](../../frontend/reference/auth/js/app.js#L166) | — | `closeAlertBtn` | `BlockStatement` | Không |
| [I00009](../../frontend/reference/auth/js/app.js#L201) | — | `isPassword` | `BlockStatement` | Có |
| [I00010](../../frontend/reference/auth/js/app.js#L227) | — | `!identifier` | `BlockStatement` | Có |
| [I00011](../../frontend/reference/auth/js/app.js#L230) | — | `!validateIdentifier(identifier)` | `BlockStatement` | Không |
| [I00012](../../frontend/reference/auth/js/app.js#L236) | — | `!password` | `BlockStatement` | Có |
| [I00013](../../frontend/reference/auth/js/app.js#L239) | — | `password.length < 8` | `BlockStatement` | Không |
| [I00014](../../frontend/reference/auth/js/app.js#L244) | — | `!isValid` | `BlockStatement` | Không |
| [I00015](../../frontend/reference/auth/js/app.js#L265) | — | `!account` | `BlockStatement` | Không |
| [I00016](../../frontend/reference/auth/js/app.js#L284) | — | `redirectUrl` | `BlockStatement` | Có |
| [I00017](../../frontend/reference/auth/js/app.js#L288) | — | `role.includes(…) &#124;&#124; role.includes(…) &#124;&#124; role.includes(…)` | `BlockStatement` | Có |
| [I00018](../../frontend/reference/auth/js/app.js#L290) | — | `role.includes(…) &#124;&#124; role.includes(…)` | `BlockStatement` | Có |
| [I00019](../../frontend/reference/auth/js/app.js#L292) | — | `role.includes(…) &#124;&#124; role.includes(…)` | `BlockStatement` | Có |
| [I00020](../../frontend/reference/auth/js/app.js#L312) | `H00050` | `identifierInput` | `ExpressionStatement` | Không |
| [I00021](../../frontend/reference/auth/js/app.js#L313) | `H00050` | `passwordInput` | `ExpressionStatement` | Không |
| [I00022](../../frontend/reference/auth/js/app.js#L319) | `H00050` | `submitBtn` | `BlockStatement` | Không |
| [I00023](../../frontend/reference/auth/js/app.js#L325) | `H00050` | `submitBtn` | `BlockStatement` | Không |
| [I00024](../../frontend/reference/auth/js/app.js#L335) | `H00050` | `!account` | `BlockStatement` | Không |
| [I00025](../../frontend/reference/auth/js/app.js#L365) | `H00051` | `identifierInput` | `BlockStatement` | Không |
| [I00026](../../frontend/reference/auth/js/app.js#L370) | `H00051` | `passwordInput` | `BlockStatement` | Không |
| [I00027](../../frontend/reference/auth/js/register.js#L49) | `H00052` | `errorEl` | `BlockStatement` | Không |
| [I00028](../../frontend/reference/auth/js/register.js#L53) | `H00052` | `inputEl` | `BlockStatement` | Không |
| [I00029](../../frontend/reference/auth/js/register.js#L54) | `H00052` | `text` | `BlockStatement` | Có |
| [I00030](../../frontend/reference/auth/js/register.js#L68) | `H00053` | `!registerMessageBox` | `ReturnStatement` | Không |
| [I00031](../../frontend/reference/auth/js/register.js#L69) | `H00053` | `!text` | `BlockStatement` | Không |
| [I00032](../../frontend/reference/auth/js/register.js#L71) | `H00053` | `registerMessageText` | `ExpressionStatement` | Không |
| [I00033](../../frontend/reference/auth/js/register.js#L76) | `H00053` | `registerMessageText` | `ExpressionStatement` | Không |
| [I00034](../../frontend/reference/auth/js/register.js#L77) | `H00053` | `registerAlertIcon` | `ExpressionStatement` | Không |
| [I00035](../../frontend/reference/auth/js/register.js#L80) | — | `registerCloseAlertBtn && registerMessageBox` | `BlockStatement` | Không |
| [I00036](../../frontend/reference/auth/js/register.js#L100) | — | `input` | `BlockStatement` | Không |
| [I00037](../../frontend/reference/auth/js/register.js#L107) | — | `agreeTermsCheckbox` | `BlockStatement` | Không |
| [I00038](../../frontend/reference/auth/js/register.js#L114) | — | `toggleRegisterPasswordBtn && registerPasswordInput` | `BlockStatement` | Không |
| [I00039](../../frontend/reference/auth/js/register.js#L122) | — | `isPassword` | `BlockStatement` | Có |
| [I00040](../../frontend/reference/auth/js/register.js#L123) | — | `eyeOpen` | `ExpressionStatement` | Không |
| [I00041](../../frontend/reference/auth/js/register.js#L124) | — | `eyeClosed` | `ExpressionStatement` | Không |
| [I00042](../../frontend/reference/auth/js/register.js#L128) | — | `eyeOpen` | `ExpressionStatement` | Không |
| [I00043](../../frontend/reference/auth/js/register.js#L129) | — | `eyeClosed` | `ExpressionStatement` | Không |
| [I00044](../../frontend/reference/auth/js/register.js#L137) | — | `registerForm` | `BlockStatement` | Không |
| [I00045](../../frontend/reference/auth/js/register.js#L157) | — | `!fullName` | `BlockStatement` | Có |
| [I00046](../../frontend/reference/auth/js/register.js#L160) | — | `fullName.length < 2` | `BlockStatement` | Không |
| [I00047](../../frontend/reference/auth/js/register.js#L166) | — | `!identifier` | `BlockStatement` | Có |
| [I00048](../../frontend/reference/auth/js/register.js#L169) | — | `!validateRegIdentifier(identifier)` | `BlockStatement` | Không |
| [I00049](../../frontend/reference/auth/js/register.js#L175) | — | `!password` | `BlockStatement` | Có |
| [I00050](../../frontend/reference/auth/js/register.js#L178) | — | `password.length < 8` | `BlockStatement` | Không |
| [I00051](../../frontend/reference/auth/js/register.js#L184) | — | `!confirmPassword` | `BlockStatement` | Có |
| [I00052](../../frontend/reference/auth/js/register.js#L187) | — | `password !== confirmPassword` | `BlockStatement` | Không |
| [I00053](../../frontend/reference/auth/js/register.js#L193) | — | `!agreeTerms` | `BlockStatement` | Không |
| [I00054](../../frontend/reference/auth/js/register.js#L198) | — | `!isValid` | `BlockStatement` | Không |
| [I00055](../../frontend/reference/auth/js/register.js#L204) | — | `submitRegisterBtn` | `BlockStatement` | Không |
| [I00056](../../frontend/reference/auth/js/register.js#L207) | — | `btnText` | `ExpressionStatement` | Không |
| [I00057](../../frontend/reference/auth/js/register.js#L211) | — | `submitRegisterBtn` | `BlockStatement` | Không |
| [I00058](../../frontend/reference/auth/js/register.js#L214) | — | `btnText` | `ExpressionStatement` | Không |
| [I00059](../../frontend/reference/auth/js/register.js#L227) | — | `stored` | `BlockStatement` | Không |
| [I00060](../../frontend/reference/auth/js/register.js#L238) | — | `existIdx > -1` | `BlockStatement` | Có |
| [I00061](../../frontend/reference/auth/js/register.js#L250) | — | `loginIdentifier` | `BlockStatement` | Không |
| [I00062](../../frontend/reference/auth/js/register.js#L257) | — | `authFlipBox` | `BlockStatement` | Có |
| [I00103](../../frontend/scripts/check-auth-mobile.cjs#L45) | `H00066` | `request.method() === …` | `ExpressionStatement` | Không |
| [I00104](../../frontend/scripts/check-auth-mobile.cjs#L46) | `H00066` | `action.endsWith(…)` | `ReturnStatement` | Không |
| [I00105](../../frontend/scripts/check-auth-mobile.cjs#L49) | `H00066` | `action.endsWith(…)` | `BlockStatement` | Không |
| [I00106](../../frontend/scripts/check-auth-mobile.cjs#L50) | `H00066` | `body.code !== …` | `ReturnStatement` | Không |
| [I00107](../../frontend/scripts/check-auth-mobile.cjs#L144) | — | `width === 1440` | `BlockStatement` | Không |
| [I00426](../../frontend/scripts/check-profile-mobile.cjs#L9) | — | `p===…` | `ReturnStatement` | Không |
| [I00427](../../frontend/scripts/check-profile-mobile.cjs#L9) | — | `p===…` | `BlockStatement` | Không |
| [I00428](../../frontend/scripts/check-profile-mobile.cjs#L9) | — | `failProfile` | `BlockStatement` | Không |
| [I00429](../../frontend/scripts/check-profile-mobile.cjs#L9) | — | `p===…` | `BlockStatement` | Không |
| [I00430](../../frontend/scripts/check-profile-mobile.cjs#L9) | — | `failPassword` | `BlockStatement` | Không |
| [I00431](../../frontend/scripts/check-profile-mobile.cjs#L9) | — | `p===…` | `ReturnStatement` | Không |
| [I00432](../../frontend/scripts/check-profile-mobile.cjs#L15) | `H00234` | `!await page.locator(…+tab+…).isVisible()` | `ExpressionStatement` | Không |
| [I00433](../../frontend/scripts/check-profile-mobile.cjs#L16) | — | `width===390` | `ExpressionStatement` | Không |
| [I00434](../../frontend/scripts/check-profile-mobile.cjs#L16) | — | `tab===…` | `ExpressionStatement` | Không |
| [I00435](../../frontend/scripts/check-profile-mobile.cjs#L16) | — | `width===375` | `ExpressionStatement` | Không |
| [I00436](../../frontend/scripts/check-profile-phone-otp.cjs#L16) | — | `p===…` | `ReturnStatement` | Không |
| [I00437](../../frontend/scripts/check-profile-phone-otp.cjs#L17) | — | `p.endsWith(…)` | `BlockStatement` | Không |
| [I00438](../../frontend/scripts/check-profile-phone-otp.cjs#L17) | — | `failSend` | `ReturnStatement` | Không |
| [I00439](../../frontend/scripts/check-profile-phone-otp.cjs#L18) | — | `p.endsWith(…)` | `BlockStatement` | Không |
| [I00440](../../frontend/scripts/check-profile-phone-otp.cjs#L18) | — | `body.code!==…` | `ReturnStatement` | Không |
| [I00441](../../frontend/scripts/check-profile-phone-otp.cjs#L19) | — | `p===…` | `BlockStatement` | Không |
| [I00442](../../frontend/scripts/check-profile-phone-otp.cjs#L19) | — | `failSave` | `BlockStatement` | Không |
| [I00443](../../frontend/scripts/check-profile-prototype.cjs#L13) | — | `url.pathname===…` | `ReturnStatement` | Không |
| [I00444](../../frontend/scripts/check-profile-prototype.cjs#L14) | — | `url.pathname===…` | `BlockStatement` | Không |
| [I00445](../../frontend/scripts/check-profile-prototype.cjs#L16) | — | `failNext` | `BlockStatement` | Không |
| [I00446](../../frontend/scripts/check-profile-prototype.cjs#L19) | — | `url.pathname===…` | `BlockStatement` | Không |
| [I00447](../../frontend/scripts/check-profile-prototype.cjs#L20) | — | `url.pathname===…` | `ReturnStatement` | Không |
| [I00448](../../frontend/scripts/check-profile-prototype.cjs#L34) | — | `width===1536&#124;&#124;width===390` | `ExpressionStatement` | Không |
| [I01241](../../frontend/src/components/GoogleSignIn.jsx#L21) | `H00548` | `window.google?.accounts?.id` | `ReturnStatement` | Không |
| [I01242](../../frontend/src/components/GoogleSignIn.jsx#L22) | `H00548` | `!googleScript` | `BlockStatement` | Không |
| [I01243](../../frontend/src/components/GoogleSignIn.jsx#L39) | `H00548` | `!identity` | `BlockStatement` | Không |
| [I01244](../../frontend/src/components/GoogleSignIn.jsx#L69) | `H00550` | `!clientId` | `ReturnStatement` | Không |
| [I01245](../../frontend/src/components/GoogleSignIn.jsx#L74) | `H00550` | `!active` | `ReturnStatement` | Không |
| [I01246](../../frontend/src/components/GoogleSignIn.jsx#L87) | `H00551` | `active` | `ExpressionStatement` | Không |
| [I01247](../../frontend/src/components/GoogleSignIn.jsx#L99) | `H00550` | `active` | `ExpressionStatement` | Không |
| [I01248](../../frontend/src/components/GoogleSignIn.jsx#L108) | `H00550` | `!clientId` | `ReturnStatement` | Không |
| [I01398](../../frontend/src/components/PasswordRecoveryDialog.jsx#L63) | `H00694` | `lock.current` | `ReturnStatement` | Không |
| [I01399](../../frontend/src/components/PasswordRecoveryDialog.jsx#L68) | `H00694` | `err.name !== …` | `BlockStatement` | Không |
| [I01400](../../frontend/src/components/PasswordRecoveryDialog.jsx#L69) | `H00694` | `!controller.current?.signal.aborted` | `BlockStatement` | Không |
| [I01401](../../frontend/src/components/PasswordRecoveryDialog.jsx#L79) | `H00695` | `!contact` | `BlockStatement` | Không |
| [I01402](../../frontend/src/components/PasswordRecoveryDialog.jsx#L92) | `H00696` | `step === …` | `ReturnStatement` | Không |
| [I01403](../../frontend/src/components/PasswordRecoveryDialog.jsx#L93) | `H00696` | `step === …` | `BlockStatement` | Không |
| [I01404](../../frontend/src/components/PasswordRecoveryDialog.jsx#L94) | `H00696` | `!/^\d{6}$/.test(code)` | `BlockStatement` | Không |
| [I01405](../../frontend/src/components/PasswordRecoveryDialog.jsx#L98) | `H00696` | `Object.keys(next).length` | `BlockStatement` | Không |
| [I01406](../../frontend/src/components/PasswordRecoveryDialog.jsx#L100) | `H00696` | `profile && getToken() !== passwordSession` | `ReturnStatement` | Không |
| [I01407](../../frontend/src/components/PasswordRecoveryDialog.jsx#L110) | `H00692` | `!lock.current` | `ExpressionStatement` | Không |
| [I01410](../../frontend/src/components/ProfilePhoneOtp.jsx#L63) | `H00710` | `window.matchMedia(…).matches` | `ExpressionStatement` | Không |
| [I01411](../../frontend/src/components/ProfilePhoneOtp.jsx#L71) | `H00711` | `event.key!==…` | `ReturnStatement` | Không |
| [I01412](../../frontend/src/components/ProfilePhoneOtp.jsx#L73) | `H00711` | `!controls.length` | `ReturnStatement` | Không |
| [I01413](../../frontend/src/components/ProfilePhoneOtp.jsx#L107) | `H00714` | `!text` | `ReturnStatement` | Không |
| [I01414](../../frontend/src/components/ProfilePhoneOtp.jsx#L121) | `H00715` | `lock.current&#124;&#124;retry>0` | `ReturnStatement` | Không |
| [I01415](../../frontend/src/components/ProfilePhoneOtp.jsx#L122) | `H00715` | `preview` | `BlockStatement` | Không |
| [I01416](../../frontend/src/components/ProfilePhoneOtp.jsx#L138) | `H00716` | `lock.current&#124;&#124;(!verified&&(code.length!==6&#124;&#124;expired))` | `ReturnStatement` | Không |
| [I01417](../../frontend/src/components/ProfilePhoneOtp.jsx#L139) | `H00716` | `preview` | `BlockStatement` | Không |
| [I01418](../../frontend/src/components/ProfilePhoneOtp.jsx#L142) | `H00716` | `!approved` | `BlockStatement` | Không |
| [I01419](../../frontend/src/components/ProfilePhoneOtp.jsx#L143) | `H00716` | `session.current!==getToken()` | `ThrowStatement` | Không |
| [I01420](../../frontend/src/components/ProfilePhoneOtp.jsx#L147) | `H00716` | `message.includes(…)` | `BlockStatement` | Có |
| [I01421](../../frontend/src/components/ProfilePhoneOtp.jsx#L148) | `H00716` | `approved` | `ExpressionStatement` | Có |
| [I01422](../../frontend/src/components/ProfilePhoneOtp.jsx#L149) | `H00716` | `expired&#124;&#124;/Mã OTP đã hết hạn&#124;Mã đã hết hạn/.test(message)` | `BlockStatement` | Có |
| [I01423](../../frontend/src/components/ProfilePhoneOtp.jsx#L150) | `H00716` | `/Mã OTP không đúng/.test(message)` | `BlockStatement` | Có |
| [I01424](../../frontend/src/components/ProfilePhoneOtp.jsx#L165) | `H00710` | `busy&#124;&#124;verified` | `ReturnStatement` | Không |
| [I01425](../../frontend/src/components/ProfilePhoneOtp.jsx#L176) | `H00710` | `!busy` | `ExpressionStatement` | Không |
| [I03185](../../frontend/src/context/AuthContext.jsx#L31) | `H01879` | `!loading` | `ReturnStatement` | Không |
| [I03186](../../frontend/src/context/AuthContext.jsx#L57) | `H01880` | `logoutTrigger.current?.isConnected` | `ExpressionStatement` | Không |
| [I03187](../../frontend/src/context/AuthContext.jsx#L77) | `H01879` | `!token` | `BlockStatement` | Không |
| [I03188](../../frontend/src/context/AuthContext.jsx#L84) | `H01879` | `current()` | `ExpressionStatement` | Không |
| [I03189](../../frontend/src/context/AuthContext.jsx#L85) | `H01879` | `!current()` | `ReturnStatement` | Không |
| [I03190](../../frontend/src/context/AuthContext.jsx#L86) | `H01879` | `[401, 403].includes(error.status)` | `BlockStatement` | Có |
| [I03191](../../frontend/src/context/AuthContext.jsx#L88) | `H01879` | `current()` | `ExpressionStatement` | Không |
| [I03192](../../frontend/src/context/AuthContext.jsx#L104) | `H01884` | `version===sessionVersion.current` | `ExpressionStatement` | Không |
| [I03193](../../frontend/src/context/AuthContext.jsx#L110) | `H01885` | `version===sessionVersion.current` | `ExpressionStatement` | Không |
| [I03194](../../frontend/src/context/AuthContext.jsx#L116) | `H01886` | `version===sessionVersion.current` | `ExpressionStatement` | Không |
| [I03195](../../frontend/src/context/AuthContext.jsx#L127) | `H01887` | `version === sessionVersion.current && getToken()` | `ExpressionStatement` | Không |
| [I03196](../../frontend/src/context/AuthContext.jsx#L139) | `H01888` | `version === sessionVersion.current && getToken()` | `ExpressionStatement` | Không |
| [I03197](../../frontend/src/context/AuthContext.jsx#L147) | `H01889` | `logoutTask.current` | `ReturnStatement` | Không |
| [I03198](../../frontend/src/context/AuthContext.jsx#L159) | `H01890` | `user` | `BlockStatement` | Không |
| [I03199](../../frontend/src/context/AuthContext.jsx#L162) | `H01890` | `menuTrigger` | `ExpressionStatement` | Không |
| [I03200](../../frontend/src/context/AuthContext.jsx#L164) | `H01890` | `!confirmed &#124;&#124; version !== sessionVersion.current` | `ReturnStatement` | Không |
| [I03201](../../frontend/src/context/AuthContext.jsx#L175) | `H01889` | `logoutTask.current === task` | `ExpressionStatement` | Không |
| [I03278](../../frontend/src/pages/AuthPage.jsx#L58) | `H01967` | `!value` | `ReturnStatement` | Không |
| [I03279](../../frontend/src/pages/AuthPage.jsx#L59) | `H01967` | `!registerEmail.test(value) && !registerPhone.test(value)` | `ReturnStatement` | Không |
| [I03280](../../frontend/src/pages/AuthPage.jsx#L146) | `H01968` | `!resendAt` | `ReturnStatement` | Không |
| [I03281](../../frontend/src/pages/AuthPage.jsx#L153) | `H01968` | `!verification` | `ReturnStatement` | Không |
| [I03282](../../frontend/src/pages/AuthPage.jsx#L163) | `H01968` | `isFlipped && otpSent` | `ExpressionStatement` | Không |
| [I03283](../../frontend/src/pages/AuthPage.jsx#L167) | `H01968` | `user` | `BlockStatement` | Không |
| [I03284](../../frontend/src/pages/AuthPage.jsx#L207) | `H01971` | `loginBusy` | `ReturnStatement` | Không |
| [I03285](../../frontend/src/pages/AuthPage.jsx#L211) | `H01971` | `!id` | `BlockStatement` | Không |
| [I03286](../../frontend/src/pages/AuthPage.jsx#L214) | `H01971` | `!loginPassword` | `BlockStatement` | Không |
| [I03287](../../frontend/src/pages/AuthPage.jsx#L219) | `H01971` | `Object.keys(nextErrors).length > 0` | `ReturnStatement` | Không |
| [I03288](../../frontend/src/pages/AuthPage.jsx#L242) | `H01972` | `loginBusy &#124;&#124; isFlipped` | `ReturnStatement` | Không |
| [I03289](../../frontend/src/pages/AuthPage.jsx#L245) | `H01972` | `!credential` | `BlockStatement` | Không |
| [I03290](../../frontend/src/pages/AuthPage.jsx#L268) | `H01973` | `otpAction &#124;&#124; resendAt &#124;&#124; verification &#124;&#124; regBusy` | `ReturnStatement` | Không |
| [I03291](../../frontend/src/pages/AuthPage.jsx#L272) | `H01973` | `error` | `ReturnStatement` | Không |
| [I03292](../../frontend/src/pages/AuthPage.jsx#L296) | `H01974` | `otpAction &#124;&#124; !otpSent &#124;&#124; regBusy` | `ReturnStatement` | Không |
| [I03293](../../frontend/src/pages/AuthPage.jsx#L297) | `H01974` | `!/^[0-9]{6}$/.test(otpCode)` | `BlockStatement` | Không |
| [I03294](../../frontend/src/pages/AuthPage.jsx#L330) | `H01975` | `regBusy &#124;&#124; otpAction` | `ReturnStatement` | Không |
| [I03295](../../frontend/src/pages/AuthPage.jsx#L336) | `H01975` | `!fullName` | `BlockStatement` | Có |
| [I03296](../../frontend/src/pages/AuthPage.jsx#L338) | `H01975` | `fullName.length < 2` | `BlockStatement` | Không |
| [I03297](../../frontend/src/pages/AuthPage.jsx#L343) | `H01975` | `invalidIdentifier` | `ExpressionStatement` | Có |
| [I03298](../../frontend/src/pages/AuthPage.jsx#L344) | `H01975` | `!verification &#124;&#124; verification.expiresAt <= Date.now()` | `BlockStatement` | Không |
| [I03299](../../frontend/src/pages/AuthPage.jsx#L348) | `H01975` | `!regPassword` | `BlockStatement` | Có |
| [I03300](../../frontend/src/pages/AuthPage.jsx#L350) | `H01975` | `!registerPassword.test(regPassword)` | `BlockStatement` | Có |
| [I03301](../../frontend/src/pages/AuthPage.jsx#L352) | `H01975` | `new TextEncoder().encode(regPassword).length > 72` | `BlockStatement` | Không |
| [I03302](../../frontend/src/pages/AuthPage.jsx#L356) | `H01975` | `!regConfirmPassword` | `BlockStatement` | Có |
| [I03303](../../frontend/src/pages/AuthPage.jsx#L358) | `H01975` | `regConfirmPassword !== regPassword` | `BlockStatement` | Không |
| [I03304](../../frontend/src/pages/AuthPage.jsx#L362) | `H01975` | `!regAgree` | `BlockStatement` | Không |
| [I03305](../../frontend/src/pages/AuthPage.jsx#L367) | `H01975` | `Object.keys(nextErrors).length > 0` | `ReturnStatement` | Không |
| [I03306](../../frontend/src/pages/AuthPage.jsx#L382) | `H01975` | `err.fields?.verificationToken` | `ExpressionStatement` | Không |
| [I03307](../../frontend/src/pages/AuthPage.jsx#L789) | `H01968` | `event.key === …` | `BlockStatement` | Không |
| [I03421](../../frontend/src/pages/InitialPasswordPage.jsx#L69) | `H02042` | `pending.current` | `ReturnStatement` | Không |
| [I03422](../../frontend/src/pages/InitialPasswordPage.jsx#L72) | `H02042` | `!oldPassword` | `ExpressionStatement` | Không |
| [I03423](../../frontend/src/pages/InitialPasswordPage.jsx#L73) | `H02042` | `!validation.newPassword && !strongPassword.test(newPassword)` | `BlockStatement` | Không |
| [I03424](../../frontend/src/pages/InitialPasswordPage.jsx#L79) | `H02042` | `invalid.length` | `BlockStatement` | Không |
| [I03425](../../frontend/src/pages/InitialPasswordPage.jsx#L88) | `H02042` | `token !== getToken()` | `ReturnStatement` | Không |
| [I03426](../../frontend/src/pages/InitialPasswordPage.jsx#L121) | `H02040` | `done` | `ExpressionStatement` | Không |
| [I03472](../../frontend/src/pages/ProfilePage.jsx#L59) | `H02054` | `import.meta.env.DEV&&params.get(…)===…` | `ExpressionStatement` | Không |
| [I03473](../../frontend/src/pages/ProfilePage.jsx#L65) | `H02054` | `!editing` | `ExpressionStatement` | Không |
| [I03474](../../frontend/src/pages/ProfilePage.jsx#L67) | `H02054` | `params.get(…)===…` | `BlockStatement` | Không |
| [I03475](../../frontend/src/pages/ProfilePage.jsx#L70) | `H02054` | `!accountMenuOpen` | `ReturnStatement` | Không |
| [I03476](../../frontend/src/pages/ProfilePage.jsx#L77) | `H02055` | `event.key===…` | `BlockStatement` | Không |
| [I03477](../../frontend/src/pages/ProfilePage.jsx#L91) | `H02056` | `key` | `BlockStatement` | Không |
| [I03478](../../frontend/src/pages/ProfilePage.jsx#L108) | `H02058` | `params.has(…)` | `BlockStatement` | Không |
| [I03479](../../frontend/src/pages/ProfilePage.jsx#L120) | `H02059` | `busy` | `ReturnStatement` | Không |
| [I03480](../../frontend/src/pages/ProfilePage.jsx#L123) | `H02059` | `!payload.fullName` | `ExpressionStatement` | Có |
| [I03481](../../frontend/src/pages/ProfilePage.jsx#L124) | `H02059` | `payload.fullName.length>100` | `ExpressionStatement` | Không |
| [I03482](../../frontend/src/pages/ProfilePage.jsx#L125) | `H02059` | `payload.phoneNumber&&!/^(0&#124;\+84)[35789]\d{8}$/.test(payload.phoneNumber)` | `ExpressionStatement` | Không |
| [I03483](../../frontend/src/pages/ProfilePage.jsx#L126) | `H02059` | `user.phoneNumber&&!payload.phoneNumber` | `ExpressionStatement` | Không |
| [I03484](../../frontend/src/pages/ProfilePage.jsx#L127) | `H02059` | `showErrors(next)` | `ReturnStatement` | Không |
| [I03485](../../frontend/src/pages/ProfilePage.jsx#L137) | `H02059` | `user.googleAccount&&payload.phoneNumber&&normalize(payload.phoneNumber)!==normalize(user.phoneNumber)` | `BlockStatement` | Có |
| [I03486](../../frontend/src/pages/ProfilePage.jsx#L153) | `H02061` | `!file&#124;&#124;busy` | `ReturnStatement` | Không |
| [I03487](../../frontend/src/pages/ProfilePage.jsx#L154) | `H02061` | `![…,…,…].includes(file.type)` | `BlockStatement` | Không |
| [I03488](../../frontend/src/pages/ProfilePage.jsx#L155) | `H02061` | `file.size>2621440` | `BlockStatement` | Không |
| [I03489](../../frontend/src/pages/ProfilePage.jsx#L170) | `H02062` | `busy` | `ReturnStatement` | Không |
| [I03490](../../frontend/src/pages/ProfilePage.jsx#L172) | `H02062` | `!passwords.oldPassword` | `ExpressionStatement` | Không |
| [I03491](../../frontend/src/pages/ProfilePage.jsx#L173) | `H02062` | `!showErrors(next)` | `ExpressionStatement` | Không |
| [I03492](../../frontend/src/pages/ProfilePage.jsx#L183) | `H02063` | `busy&#124;&#124;passwordTask.current` | `ReturnStatement` | Không |
| [I03493](../../frontend/src/pages/ProfilePage.jsx#L185) | `H02063` | `getToken()!==passwordSession` | `ReturnStatement` | Không |
| [I03494](../../frontend/src/pages/ProfilePage.jsx#L185) | `H02063` | `getToken()===passwordSession` | `ExpressionStatement` | Không |
| [I03495](../../frontend/src/pages/ProfilePage.jsx#L201) | `H02065` | `busy` | `ReturnStatement` | Không |
| [I03496](../../frontend/src/pages/ProfilePage.jsx#L201) | `H02065` | `await logout()===false` | `ReturnStatement` | Không |
| [I03497](../../frontend/src/pages/ProfilePage.jsx#L211) | `H02066` | `busy` | `ReturnStatement` | Không |
| [I03498](../../frontend/src/pages/ProfilePage.jsx#L212) | `H02066` | `window.matchMedia(…).matches` | `ExpressionStatement` | Không |
| [I03499](../../frontend/src/pages/ProfilePage.jsx#L225) | `H02067` | `tabButton` | `ExpressionStatement` | Không |
| [I03500](../../frontend/src/pages/ProfilePage.jsx#L226) | `H02067` | `target.closest(…)` | `ExpressionStatement` | Không |
| [I03501](../../frontend/src/pages/ProfilePage.jsx#L227) | `H02067` | `target.closest(…)` | `ExpressionStatement` | Không |
| [I03502](../../frontend/src/pages/ProfilePage.jsx#L228) | `H02067` | `target.closest(…)` | `BlockStatement` | Không |
| [I03503](../../frontend/src/pages/ProfilePage.jsx#L229) | `H02067` | `target.closest(…)&&!busy` | `BlockStatement` | Không |
| [I03504](../../frontend/src/pages/ProfilePage.jsx#L230) | `H02067` | `target.closest(…)` | `ExpressionStatement` | Không |
| [I03505](../../frontend/src/pages/ProfilePage.jsx#L231) | `H02067` | `target.closest(…)` | `ExpressionStatement` | Không |
| [I03506](../../frontend/src/pages/ProfilePage.jsx#L232) | `H02067` | `target.closest(…)` | `ExpressionStatement` | Không |
| [I03507](../../frontend/src/pages/ProfilePage.jsx#L233) | `H02067` | `eye` | `BlockStatement` | Không |
| [I03508](../../frontend/src/pages/ProfilePage.jsx#L242) | `H02068` | `event.target.id===…` | `BlockStatement` | Không |
| [I03509](../../frontend/src/pages/ProfilePage.jsx#L243) | `H02068` | `!name` | `ReturnStatement` | Không |
| [I03510](../../frontend/src/pages/ProfilePage.jsx#L244) | `H02068` | `Object.hasOwn(emptyPasswords,name)` | `ExpressionStatement` | Có |
| [I03511](../../frontend/src/pages/ProfilePage.jsx#L252) | `H02069` | `event.target.id===…` | `ExpressionStatement` | Có |
| [I03512](../../frontend/src/pages/ProfilePage.jsx#L252) | `H02069` | `event.target.id===…` | `ExpressionStatement` | Không |
| [I03513](../../frontend/src/pages/ProfilePage.jsx#L253) | `H02054` | `!busy` | `ExpressionStatement` | Không |
| [I03514](../../frontend/src/pages/ProfilePrototype.jsx#L68) | `H02070` | `event.key===…&#124;&#124;event.key===…` | `BlockStatement` | Không |
| [I04297](../../frontend/src/services/auth.js#L62) | `H02659` | `authenticated&&readIdentity!==token` | `BlockStatement` | Không |
| [I04298](../../frontend/src/services/auth.js#L74) | `H02659` | `error.name === …` | `ThrowStatement` | Không |
| [I04299](../../frontend/src/services/auth.js#L77) | `H02659` | `response.status===304&&cached` | `BlockStatement` | Không |
| [I04300](../../frontend/src/services/auth.js#L78) | `H02659` | `authenticated&&getToken()!==token` | `ThrowStatement` | Không |
| [I04301](../../frontend/src/services/auth.js#L81) | `H02659` | `response.ok && responseType === …` | `ReturnStatement` | Không |
| [I04302](../../frontend/src/services/auth.js#L82) | `H02659` | `response.ok && responseType === …` | `BlockStatement` | Không |
| [I04303](../../frontend/src/services/auth.js#L83) | `H02659` | `response.body && response.headers.get(…)?.startsWith(…)` | `ReturnStatement` | Không |
| [I04304](../../frontend/src/services/auth.js#L87) | `H02659` | `response.status === 401 && token && getToken() === token && ![…, …].includes(path)` | `BlockStatement` | Không |
| [I04305](../../frontend/src/services/auth.js#L91) | `H02659` | `!response.ok &#124;&#124; !result?.success` | `BlockStatement` | Không |
| [I04306](../../frontend/src/services/auth.js#L95) | `H02659` | `method !== … && /\/api\/(?:services&#124;service-&#124;staff\/service)/.test(basePath + path)` | `ExpressionStatement` | Không |
| [I04307](../../frontend/src/services/auth.js#L97) | `H02659` | `method===…&&responseType===…&&etag&&(!authenticated&#124;&#124;getToken()===token)` | `BlockStatement` | Không |
| [I04308](../../frontend/src/services/auth.js#L99) | `H02659` | `readCache.size>100` | `ExpressionStatement` | Không |
| [I04574](../../frontend/src/services/password-recovery.js#L20) | `H02938` | `text.includes(…)` | `ReturnStatement` | Không |
| [I04575](../../frontend/src/services/password-recovery.js#L32) | `H02939` | `!password.trim() &#124;&#124; password.length < 6 &#124;&#124; new TextEncoder().encode(password).length > 72` | `ExpressionStatement` | Có |
| [I04576](../../frontend/src/services/password-recovery.js#L34) | `H02939` | `current !== undefined && password === current` | `ExpressionStatement` | Không |
| [I04577](../../frontend/src/services/password-recovery.js#L35) | `H02939` | `!confirm &#124;&#124; password !== confirm` | `ExpressionStatement` | Không |
| [I04578](../../frontend/src/services/password-recovery.js#L45) | `H02940` | `!user` | `ReturnStatement` | Không |
| [I04579](../../frontend/src/services/password-recovery.js#L85) | `H02944` | `!timestamp(data?.resendAt) &#124;&#124; !timestamp(data?.expiresAt) &#124;&#124; ![…, …].includes(data?.channel)` | `ThrowStatement` | Không |
| [I04580](../../frontend/src/services/password-recovery.js#L99) | `H02945` | `typeof data?.verificationToken !== … &#124;&#124; !data.verificationToken &#124;&#124; !timestamp(data.expiresAt)` | `ThrowStatement` | Không |
| [I05423](../../mobile/scripts/check-auth-backend.cjs#L15) | — | `!email &#124;&#124; !password` | `ThrowStatement` | Không |
| [I05513](../../mobile/scripts/check-profile-backend.cjs#L9) | — | `!email&#124;&#124;!password` | `ThrowStatement` | Không |
| [I05514](../../mobile/scripts/check-profile.cjs#L19) | — | `method === …` | `ReturnStatement` | Không |
| [I05515](../../mobile/scripts/check-profile.cjs#L20) | — | `url.pathname === …` | `ReturnStatement` | Không |
| [I05516](../../mobile/scripts/check-profile.cjs#L21) | — | `url.pathname === …` | `ReturnStatement` | Không |
| [I05517](../../mobile/scripts/check-profile.cjs#L22) | — | `url.pathname === …` | `BlockStatement` | Không |
| [I05518](../../mobile/scripts/check-profile.cjs#L23) | — | `url.pathname === …` | `BlockStatement` | Không |
| [I05519](../../mobile/scripts/check-profile.cjs#L24) | — | `url.pathname === …` | `ReturnStatement` | Không |
| [I05520](../../mobile/scripts/check-profile.cjs#L25) | — | `url.pathname.includes(…)` | `ReturnStatement` | Không |
| [I06354](../../mobile/src/components/auth/auth-field.tsx#L27) | `H04315` | `password` | `BlockStatement` | Không |
| [I06355](../../mobile/src/components/auth/auth-header.tsx#L35) | `H04318` | `disabled` | `ReturnStatement` | Không |
| [I06356](../../mobile/src/components/auth/auth-header.tsx#L36) | `H04318` | `onBack` | `BlockStatement` | Có |
| [I06357](../../mobile/src/components/auth/auth-header.tsx#L38) | `H04318` | `router.canGoBack()` | `BlockStatement` | Có |
| [I06358](../../mobile/src/components/auth/auth-header.tsx#L45) | `H04317` | `mode === …` | `BlockStatement` | Không |
| [I06359](../../mobile/src/components/auth/auth-input.tsx#L63) | `H04320` | `isInvalid` | `ReturnStatement` | Không |
| [I06360](../../mobile/src/components/auth/auth-input.tsx#L64) | `H04320` | `focused` | `ReturnStatement` | Không |
| [I06361](../../mobile/src/components/auth/auth-input.tsx#L74) | `H04321` | `isInvalid` | `ReturnStatement` | Không |
| [I06362](../../mobile/src/components/auth/auth-input.tsx#L75) | `H04321` | `focused` | `ReturnStatement` | Không |
| [I06363](../../mobile/src/components/auth/auth-screen.tsx#L22) | `H04324` | `mode === …` | `BlockStatement` | Không |
| [I06364](../../mobile/src/components/auth/google-sign-in-button.tsx#L52) | `H04326` | `disabled &#124;&#124; request.current &#124;&#124; !availability.available &#124;&#124; (attempt && code.length !== 8)` | `ReturnStatement` | Không |
| [I06365](../../mobile/src/components/auth/google-sign-in-button.tsx#L59) | `H04326` | `attempt` | `BlockStatement` | Có |
| [I06366](../../mobile/src/components/auth/google-sign-in-button.tsx#L61) | `H04326` | `availability.mode === …` | `BlockStatement` | Có |
| [I06367](../../mobile/src/components/auth/google-sign-in-button.tsx#L63) | `H04326` | `mounted.current` | `ExpressionStatement` | Không |
| [I06368](../../mobile/src/components/auth/google-sign-in-button.tsx#L66) | `H04326` | `token && mounted.current` | `ExpressionStatement` | Không |
| [I06369](../../mobile/src/components/auth/google-sign-in-button.tsx#L69) | `H04326` | `!mounted.current` | `ReturnStatement` | Không |
| [I06370](../../mobile/src/components/auth/google-sign-in-button.tsx#L71) | `H04326` | `attempt && error instanceof AuthError && error.status === 410` | `BlockStatement` | Có |
| [I06371](../../mobile/src/components/auth/google-sign-in-button.tsx#L75) | `H04326` | `attempt` | `BlockStatement` | Có |
| [I06372](../../mobile/src/components/auth/google-sign-in-button.tsx#L82) | `H04326` | `mounted.current` | `BlockStatement` | Không |
| [I06373](../../mobile/src/components/auth/google-sign-in-button.web.tsx#L34) | `H04328` | `existing` | `ReturnStatement` | Không |
| [I06374](../../mobile/src/components/auth/google-sign-in-button.web.tsx#L35) | `H04328` | `!scriptPromise` | `ExpressionStatement` | Không |
| [I06375](../../mobile/src/components/auth/google-sign-in-button.web.tsx#L42) | `H04328` | `!sdk` | `BlockStatement` | Không |
| [I06376](../../mobile/src/components/auth/google-sign-in-button.web.tsx#L65) | `H04330` | `disabled` | `ReturnStatement` | Không |
| [I06377](../../mobile/src/components/auth/google-sign-in-button.web.tsx#L66) | `H04330` | `!credential` | `BlockStatement` | Không |
| [I06378](../../mobile/src/components/auth/google-sign-in-button.web.tsx#L71) | `H04330` | `!clientId` | `ReturnStatement` | Không |
| [I06379](../../mobile/src/components/auth/google-sign-in-button.web.tsx#L75) | `H04330` | `!active &#124;&#124; !element` | `ReturnStatement` | Không |
| [I06380](../../mobile/src/components/auth/google-sign-in-button.web.tsx#L76) | `H04331` | `active` | `ExpressionStatement` | Không |
| [I06381](../../mobile/src/components/auth/google-sign-in-button.web.tsx#L78) | `H04330` | `active` | `ExpressionStatement` | Không |
| [I06382](../../mobile/src/components/auth/google-sign-in-button.web.tsx#L81) | `H04330` | `!clientId` | `ReturnStatement` | Không |
| [I06383](../../mobile/src/components/auth/hero-illustration.tsx#L24) | `H04332` | `compact` | `BlockStatement` | Không |
| [I06384](../../mobile/src/components/auth/inline-error.tsx#L24) | `H04333` | `!message` | `ReturnStatement` | Không |
| [I06385](../../mobile/src/components/auth/login-view.tsx#L79) | `H04334` | `user` | `BlockStatement` | Không |
| [I06386](../../mobile/src/components/auth/login-view.tsx#L103) | `H04336` | `pendingRef.current &#124;&#124; busy &#124;&#124; loading &#124;&#124; googleProviderBusy` | `ReturnStatement` | Không |
| [I06387](../../mobile/src/components/auth/login-view.tsx#L109) | `H04336` | `validationErrors.email` | `BlockStatement` | Không |
| [I06388](../../mobile/src/components/auth/login-view.tsx#L114) | `H04336` | `validationErrors.password` | `BlockStatement` | Không |
| [I06389](../../mobile/src/components/auth/login-view.tsx#L149) | `H04337` | `pendingRef.current &#124;&#124; loading` | `ReturnStatement` | Không |
| [I06390](../../mobile/src/components/auth/password-input.tsx#L34) | `H04339` | `!editable` | `ReturnStatement` | Không |
| [I06391](../../mobile/src/components/auth/register-view.tsx#L75) | `H04341` | `user` | `BlockStatement` | Không |
| [I06392](../../mobile/src/components/auth/register-view.tsx#L86) | `H04342` | `field === …` | `BlockStatement` | Không |
| [I06393](../../mobile/src/components/auth/register-view.tsx#L109) | `H04343` | `pendingRef.current &#124;&#124; busy &#124;&#124; loading` | `ReturnStatement` | Không |
| [I06394](../../mobile/src/components/auth/register-view.tsx#L112) | `H04343` | `otpSent && !resend && !/^[0-9]{6}$/.test(otp)` | `BlockStatement` | Không |
| [I06395](../../mobile/src/components/auth/register-view.tsx#L119) | `H04343` | `firstInvalid` | `BlockStatement` | Không |
| [I06396](../../mobile/src/components/auth/register-view.tsx#L132) | `H04343` | `!otpSent &#124;&#124; resend` | `BlockStatement` | Không |
| [I06397](../../mobile/src/components/auth/register-view.tsx#L161) | `H04344` | `router.canGoBack()` | `BlockStatement` | Có |
| [I06960](../../mobile/src/components/profile/password-form.tsx#L64) | `H04858` | `lock.current` | `ReturnStatement` | Không |
| [I06961](../../mobile/src/components/profile/password-form.tsx#L69) | `H04858` | `Object.keys(validation).length` | `ReturnStatement` | Không |
| [I06962](../../mobile/src/components/profile/password-form.tsx#L76) | `H04858` | `initialChange` | `ExpressionStatement` | Không |
| [I06963](../../mobile/src/components/profile/password-form.tsx#L78) | `H04858` | `err instanceof AuthError` | `ExpressionStatement` | Không |
| [I06964](../../mobile/src/components/profile/password-form.tsx#L94) | `H04859` | `lock.current` | `ReturnStatement` | Không |
| [I06965](../../mobile/src/components/profile/phone-otp-dialog.tsx#L45) | `H04861` | `lock.current` | `ReturnStatement` | Không |
| [I06966](../../mobile/src/components/profile/phone-otp-dialog.tsx#L45) | `H04861` | `!verified&&!/^\d{6}$/.test(code)` | `BlockStatement` | Không |
| [I06967](../../mobile/src/components/profile/phone-otp-dialog.tsx#L47) | `H04861` | `!verified` | `BlockStatement` | Không |
| [I06968](../../mobile/src/components/profile/phone-otp-dialog.tsx#L48) | `H04861` | `message.includes(…)` | `ExpressionStatement` | Không |
| [I06969](../../mobile/src/components/profile/phone-otp-dialog.tsx#L59) | `H04862` | `lock.current&#124;&#124;retry>0` | `ReturnStatement` | Không |
| [I06970](../../mobile/src/components/profile/phone-otp-dialog.tsx#L63) | `H04860` | `!busy` | `ExpressionStatement` | Không |
| [I06971](../../mobile/src/components/profile/private-profile-gate.tsx#L26) | `H04863` | `user` | `ReturnStatement` | Không |
| [I06972](../../mobile/src/components/profile/private-profile-gate.tsx#L27) | `H04863` | `sessionError` | `ExpressionStatement` | Có |
| [I06973](../../mobile/src/components/profile/profile-ui.tsx#L45) | `H04866` | `router.canGoBack()` | `ExpressionStatement` | Có |
| [I06974](../../mobile/src/components/profile/profile-ui.tsx#L79) | `H04869` | `!busy` | `ExpressionStatement` | Không |
| [I07076](../../mobile/src/context/auth-context.tsx#L59) | `H04973` | `!context` | `ThrowStatement` | Không |
| [I07219](../../mobile/src/services/auth.ts#L63) | `H05054` | `!identifier` | `ExpressionStatement` | Có |
| [I07220](../../mobile/src/services/auth.ts#L64) | `H05054` | `!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier) && !/^(?:0&#124;\+84)[35789]\d{8}$/.test(identifier)` | `BlockStatement` | Không |
| [I07221](../../mobile/src/services/auth.ts#L67) | `H05054` | `!values.password.trim()` | `ExpressionStatement` | Có |
| [I07222](../../mobile/src/services/auth.ts#L68) | `H05054` | `values.password.length < 6` | `ExpressionStatement` | Không |
| [I07223](../../mobile/src/services/auth.ts#L80) | `H05055` | `!values.email.trim()` | `ExpressionStatement` | Có |
| [I07224](../../mobile/src/services/auth.ts#L81) | `H05055` | `!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())` | `ExpressionStatement` | Không |
| [I07225](../../mobile/src/services/auth.ts#L82) | `H05055` | `!values.fullName.trim()` | `ExpressionStatement` | Không |
| [I07226](../../mobile/src/services/auth.ts#L83) | `H05055` | `!values.confirmPassword` | `ExpressionStatement` | Có |
| [I07227](../../mobile/src/services/auth.ts#L84) | `H05055` | `values.confirmPassword !== values.password` | `ExpressionStatement` | Không |
| [I07228](../../mobile/src/services/auth.ts#L101) | `H05056` | `!values.fullName.trim()` | `ExpressionStatement` | Có |
| [I07229](../../mobile/src/services/auth.ts#L102) | `H05056` | `values.fullName.trim().length > 100` | `ExpressionStatement` | Không |
| [I07230](../../mobile/src/services/auth.ts#L103) | `H05056` | `values.phoneNumber && !/^(?:0&#124;\+84)[35789]\d{8}$/.test(values.phoneNumber.trim())` | `ExpressionStatement` | Không |
| [I07231](../../mobile/src/services/auth.ts#L104) | `H05056` | `(values.organization?.trim().length &#124;&#124; 0) > 255` | `ExpressionStatement` | Không |
| [I07232](../../mobile/src/services/auth.ts#L105) | `H05056` | `(values.preferredArea?.trim().length &#124;&#124; 0) > 255` | `ExpressionStatement` | Không |
| [I07233](../../mobile/src/services/auth.ts#L106) | `H05056` | `values.avatar && (!/^data:image\/(png&#124;jpeg&#124;webp);base64,[A-Za-z0-9+/=]+$/.test(values.avatar) &#124;&#124; values.avatar.length > 3495300)` | `ExpressionStatement` | Không |
| [I07234](../../mobile/src/services/auth.ts#L118) | `H05057` | `!values.oldPassword.trim()` | `ExpressionStatement` | Không |
| [I07235](../../mobile/src/services/auth.ts#L119) | `H05057` | `!values.newPassword.trim() &#124;&#124; values.newPassword.length < 6` | `ExpressionStatement` | Có |
| [I07236](../../mobile/src/services/auth.ts#L120) | `H05057` | `values.newPassword === values.oldPassword` | `ExpressionStatement` | Có |
| [I07237](../../mobile/src/services/auth.ts#L121) | `H05057` | `initialChange && !/^(?=.*\p{Lu})(?=.*\p{Ll})(?=.*\p{Nd}).{8,}$/su.test(values.newPassword)` | `BlockStatement` | Không |
| [I07238](../../mobile/src/services/auth.ts#L124) | `H05057` | `values.newPassword !== values.confirmNewPassword` | `ExpressionStatement` | Không |
| [I07239](../../mobile/src/services/auth.ts#L151) | `H05059` | `Platform.OS === …` | `ExpressionStatement` | Có |
| [I07240](../../mobile/src/services/auth.ts#L159) | `H05060` | `Platform.OS === …` | `ExpressionStatement` | Có |
| [I07241](../../mobile/src/services/auth.ts#L188) | `H05063` | `!record(value) &#124;&#124; !Number.isSafeInteger(value.userId) &#124;&#124; (value.userId as number) <= 0 &#124;&#124; typeof value.fullName !== … &#124;&#124; !value.fullName.trim() &#124;&#124;` | `ThrowStatement` | Không |
| [I07242](../../mobile/src/services/auth.ts#L217) | `H05064` | `!value` | `ThrowStatement` | Không |
| [I07243](../../mobile/src/services/auth.ts#L220) | `H05064` | `![…, …].includes(url.protocol) &#124;&#124; url.username &#124;&#124; url.password &#124;&#124; url.search &#124;&#124; url.hash` | `ThrowStatement` | Không |
| [I07244](../../mobile/src/services/auth.ts#L256) | `H05066` | `!base` | `ThrowStatement` | Không |
| [I07245](../../mobile/src/services/auth.ts#L302) | `H05068` | `signal?.aborted` | `ExpressionStatement` | Không |
| [I07246](../../mobile/src/services/auth.ts#L306) | `H05068` | `controller.signal.aborted` | `ThrowStatement` | Không |
| [I07247](../../mobile/src/services/auth.ts#L314) | `H05068` | `controller.signal.aborted` | `ThrowStatement` | Không |
| [I07248](../../mobile/src/services/auth.ts#L315) | `H05068` | `!response.ok &#124;&#124; (record(result) && result.success === false)` | `BlockStatement` | Không |
| [I07249](../../mobile/src/services/auth.ts#L317) | `H05068` | `record(result) && record(result.data)` | `BlockStatement` | Không |
| [I07250](../../mobile/src/services/auth.ts#L320) | `H05068` | `typeof message === …` | `ExpressionStatement` | Không |
| [I07251](../../mobile/src/services/auth.ts#L327) | `H05068` | `!record(result) &#124;&#124; result.success !== true &#124;&#124; !Object.prototype.hasOwnProperty.call(result, …)` | `ThrowStatement` | Không |
| [I07252](../../mobile/src/services/auth.ts#L330) | `H05068` | `timedOut` | `ThrowStatement` | Không |
| [I07253](../../mobile/src/services/auth.ts#L331) | `H05068` | `signal?.aborted` | `ThrowStatement` | Không |
| [I07254](../../mobile/src/services/auth.ts#L332) | `H05068` | `error instanceof AuthError` | `ThrowStatement` | Không |
| [I07255](../../mobile/src/services/auth.ts#L349) | `H05070` | `!record(data) &#124;&#124; typeof data.accessToken !== … &#124;&#124; !data.accessToken.trim() &#124;&#124; /\s/.test(data.accessToken)` | `ThrowStatement` | Không |
| [I07256](../../mobile/src/services/auth.ts#L360) | `H05071` | `Object.keys(errors).length` | `ThrowStatement` | Không |
| [I07257](../../mobile/src/services/auth.ts#L373) | `H05072` | `!record(data)&#124;&#124;typeof data.phoneNumber!==…&#124;&#124;typeof data.expiresAt!==…&#124;&#124;typeof data.resendAt!==…&#124;&#124;!Number.isFinite(Date.parse(data.expiresAt))&#124;&#124;!Nu` | `ThrowStatement` | Không |
| [I07258](../../mobile/src/services/auth.ts#L385) | `H05073` | `!record(data)&#124;&#124;data.verified!==true` | `ThrowStatement` | Không |
| [I07259](../../mobile/src/services/auth.ts#L414) | `H05075` | `data !== null` | `ThrowStatement` | Không |
| [I07260](../../mobile/src/services/auth.ts#L425) | `H05076` | `typeof idToken !== … &#124;&#124; !idToken.trim() &#124;&#124; idToken.length > 8192 &#124;&#124; /\s/.test(idToken)` | `BlockStatement` | Không |
| [I07261](../../mobile/src/services/auth.ts#L440) | `H05077` | `!record(data) &#124;&#124; typeof data.id !== … &#124;&#124; typeof data.proof !== … &#124;&#124; !googleAttemptToken.test(data.id) &#124;&#124; !googleAttemptToken.test(data.proof)` | `ThrowStatement` | Không |
| [I07262](../../mobile/src/services/auth.ts#L453) | `H05078` | `!/^[0-9]{8}$/.test(code)` | `ThrowStatement` | Không |
| [I07263](../../mobile/src/services/auth.ts#L477) | `H05080` | `!record(data) &#124;&#124; !Number.isInteger(data.expiresInSeconds)` | `ThrowStatement` | Không |
| [I07264](../../mobile/src/services/auth.ts#L490) | `H05081` | `!record(data) &#124;&#124; typeof data.verificationToken !== … &#124;&#124; !data.verificationToken.trim()` | `ThrowStatement` | Không |
| [I07265](../../mobile/src/services/auth.ts#L523) | `H05084` | `data !== null` | `ThrowStatement` | Không |
| [I07266](../../mobile/src/services/auth.ts#L592) | — | `!this.active &#124;&#124; this.submitting` | `ReturnStatement` | Không |
| [I07267](../../mobile/src/services/auth.ts#L597) | — | `!this.current(id)` | `ReturnStatement` | Không |
| [I07268](../../mobile/src/services/auth.ts#L599) | — | `this.current(id)` | `ExpressionStatement` | Không |
| [I07269](../../mobile/src/services/auth.ts#L601) | — | `!this.current(id)` | `ReturnStatement` | Không |
| [I07270](../../mobile/src/services/auth.ts#L604) | — | `failure.status === 401 &#124;&#124; failure.status === 403` | `BlockStatement` | Không |
| [I07271](../../mobile/src/services/auth.ts#L607) | — | `this.current(id)` | `ExpressionStatement` | Không |
| [I07272](../../mobile/src/services/auth.ts#L611) | — | `this.current(id)` | `ExpressionStatement` | Không |
| [I07273](../../mobile/src/services/auth.ts#L612) | — | `this.current(id)` | `ExpressionStatement` | Không |
| [I07274](../../mobile/src/services/auth.ts#L621) | `H05091` | `this.submitting` | `ThrowStatement` | Không |
| [I07275](../../mobile/src/services/auth.ts#L622) | `H05091` | `!this.active` | `ThrowStatement` | Không |
| [I07276](../../mobile/src/services/auth.ts#L629) | `H05091` | `failure.status === 401 && this.current(id) && this.state.user` | `BlockStatement` | Không |
| [I07277](../../mobile/src/services/auth.ts#L631) | `H05091` | `this.current(id)` | `ExpressionStatement` | Không |
| [I07278](../../mobile/src/services/auth.ts#L633) | `H05091` | `this.current(id)` | `ExpressionStatement` | Không |
| [I07279](../../mobile/src/services/auth.ts#L637) | `H05091` | `this.current(id)` | `ExpressionStatement` | Không |
| [I07280](../../mobile/src/services/auth.ts#L649) | `H05092` | `!this.current(id)` | `ThrowStatement` | Không |
| [I07281](../../mobile/src/services/auth.ts#L651) | `H05092` | `!this.current(id)` | `ThrowStatement` | Không |
| [I07282](../../mobile/src/services/auth.ts#L659) | `H05092` | `!this.current(id)` | `BlockStatement` | Không |
| [I07283](../../mobile/src/services/auth.ts#L664) | `H05092` | `this.current(id)` | `ExpressionStatement` | Không |
| [I07284](../../mobile/src/services/auth.ts#L676) | — | `!token&#124;&#124;!this.state.user` | `ThrowStatement` | Không |
| [I07285](../../mobile/src/services/auth.ts#L677) | — | `!this.current(id)` | `ThrowStatement` | Không |
| [I07286](../../mobile/src/services/auth.ts#L679) | — | `!this.current(id)` | `ThrowStatement` | Không |
| [I07287](../../mobile/src/services/auth.ts#L681) | — | `!result` | `ThrowStatement` | Không |
| [I07288](../../mobile/src/services/auth.ts#L685) | — | `!token&#124;&#124;!this.state.user` | `ThrowStatement` | Không |
| [I07289](../../mobile/src/services/auth.ts#L686) | — | `!this.current(id)` | `ThrowStatement` | Không |
| [I07290](../../mobile/src/services/auth.ts#L688) | — | `!this.current(id)` | `ThrowStatement` | Không |
| [I07291](../../mobile/src/services/auth.ts#L693) | — | `!token &#124;&#124; !expectedUser` | `ThrowStatement` | Không |
| [I07292](../../mobile/src/services/auth.ts#L694) | — | `!this.current(id)` | `ThrowStatement` | Không |
| [I07293](../../mobile/src/services/auth.ts#L696) | — | `user.userId !== expectedUser` | `ThrowStatement` | Không |
| [I07294](../../mobile/src/services/auth.ts#L697) | — | `this.current(id)` | `ExpressionStatement` | Không |
| [I07295](../../mobile/src/services/auth.ts#L702) | — | `!token &#124;&#124; !this.state.user` | `ThrowStatement` | Không |
| [I07296](../../mobile/src/services/auth.ts#L703) | — | `!this.current(id)` | `ThrowStatement` | Không |
| [I07297](../../mobile/src/services/auth.ts#L705) | — | `initialChange && this.current(id)` | `BlockStatement` | Không |
| [I07298](../../mobile/src/services/auth.ts#L707) | — | `this.current(id)` | `ExpressionStatement` | Không |
| [I07299](../../mobile/src/services/auth.ts#L713) | — | `token` | `BlockStatement` | Không |
| [I07300](../../mobile/src/services/auth.ts#L717) | — | `this.current(id)` | `ExpressionStatement` | Không |
| [I07301](../../mobile/src/services/auth.ts#L718) | — | `remoteError` | `ThrowStatement` | Không |
| [I08701](../../src/main/java/org/hlrcs/configuration/SecurityConfig.java#L123) | `H06067` | `(googleMobileBrowserOrigin != null && googleMobileBrowserOrigin.startsWith(…))` | `VARIABLE` | Không |
| [I08702](../../src/main/java/org/hlrcs/configuration/SecurityConfig.java#L141) | `H06068` | `(configuredUrl == null &#124;&#124; configuredUrl.isBlank())` | `RETURN` | Không |
| [I08703](../../src/main/java/org/hlrcs/configuration/SecurityConfig.java#L144) | `H06068` | `(….equalsIgnoreCase(url.getScheme()) && url.getHost() != null && url.getUserInfo() == null)` | `VARIABLE` | Không |
| [I08704](../../src/main/java/org/hlrcs/configuration/SecurityConfig.java#L146) | `H06068` | `(!allowedOrigins.contains(origin))` | `EXPRESSION_STATEMENT` | Không |
| [I09031](../../src/main/java/org/hlrcs/security/CustomUserDetails.java#L41) | `H07421` | `(user.getRole() != null)` | `EXPRESSION_STATEMENT` | Không |
| [I09032](../../src/main/java/org/hlrcs/security/CustomUserDetailsService.java#L76) | `H07431` | `(local == null)` | `RETURN` | Không |
| [I09033](../../src/main/java/org/hlrcs/security/GoogleTokenVerifier.java#L66) | `H07434` | `(clientId.isEmpty())` | `THROW` | Không |
| [I09034](../../src/main/java/org/hlrcs/security/GoogleTokenVerifier.java#L76) | `H07434` | `((….equals(issuer) &#124;&#124; ….equals(issuer)) && jwt.getAudience() != null && jwt.getAudience().contains(clientId) && (jwt.getAudience().size() == 1 &#124;&#124; clientId.equals(jwt.getClaimAsString(…))) && jwt.getExpiresAt() != null && jwt.getExpiresAt().isAfter(Instant.now()) && (expectedNonce == null &#124;&#124; expectedNonce.equals(jwt.getClaimAsString(…))) && Boolean.TRUE.equals(jwt.getClaimAsBoolean(…)) && email != null && email.contains(…) && email.length() <= 255 && subject != null && !subject.isBlank() && subject.length() <= 255)` | `RETURN` | Không |
| [I09035](../../src/main/java/org/hlrcs/security/JwtAuthenticationFilter.java#L62) | `H07438` | `(StringUtils.hasText(jwt))` | `VARIABLE` | Không |
| [I09036](../../src/main/java/org/hlrcs/security/JwtAuthenticationFilter.java#L65) | `H07438` | `(userDetails.isEnabled() && tokenProvider.isCurrentSession(claims, userDetails.getUser()))` | `VARIABLE` | Không |
| [I09037](../../src/main/java/org/hlrcs/security/JwtAuthenticationFilter.java#L77) | `H07438` | `(SecurityContextHolder.getContext().getAuthentication() instanceof UsernamePasswordAuthenticationToken auth && auth.getPrincipal() instanceof CustomUserDetails principal && principal.getUser().isPasswordChangeRequired() && requiresPasswordChange(request))` | `EXPRESSION_STATEMENT` | Không |
| [I09038](../../src/main/java/org/hlrcs/security/JwtAuthenticationFilter.java#L115) | `H07440` | `(StringUtils.hasText(bearerToken) && bearerToken.startsWith(…))` | `RETURN` | Không |
| [I09039](../../src/main/java/org/hlrcs/security/JwtAuthenticationFilter.java#L119) | `H07440` | `(request.getCookies() != null)` | `ENHANCED_FOR_LOOP` | Không |
| [I09040](../../src/main/java/org/hlrcs/security/JwtAuthenticationFilter.java#L121) | `H07440` | `(….equals(cookie.getName()))` | `RETURN` | Không |
| [I10344](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L64) | `H08251` | `(challenge.getSentAt() != null && now.isBefore(challenge.getSentAt().plusSeconds(60)))` | `THROW` | Không |
| [I10345](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L66) | `H08251` | `(challenge.getWindowStart() == null &#124;&#124; !now.isBefore(challenge.getWindowStart().plusSeconds(86400)))` | `EXPRESSION_STATEMENT` | Không |
| [I10346](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L69) | `H08251` | `(challenge.getSends() >= 10)` | `THROW` | Không |
| [I10347](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L84) | `H08251` | `(user != null && contact.phone())` | `VARIABLE` | Có |
| [I10348](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L90) | `H08251` | `(user != null)` | `EXPRESSION_STATEMENT` | Không |
| [I10349](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L113) | `H08252` | `(!bound(challenge, user) &#124;&#124; challenge.isVerified() &#124;&#124; challenge.getFailedAttempts() >= 5)` | `THROW` | Không |
| [I10350](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L116) | `H08252` | `(!valid)` | `EXPRESSION_STATEMENT` | Không |
| [I10351](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L141) | `H08253` | `(!bound(challenge, user) &#124;&#124; !challenge.isVerified() &#124;&#124; challenge.getSecretHash() == null &#124;&#124; !encoder.matches(token, challenge.getSecretHash()))` | `THROW` | Không |
| [I10352](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L144) | `H08253` | `(encoder.matches(password, user.getPasswordHash()))` | `THROW` | Không |
| [I10353](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L146) | `H08253` | `(user.isPasswordChangeRequired())` | `EXPRESSION_STATEMENT` | Không |
| [I10354](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L172) | `H08254` | `(expectedUserId != null && (user == null &#124;&#124; !expectedUserId.equals(user.getUserId())))` | `THROW` | Không |
| [I10355](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L174) | `H08254` | `(user == null &#124;&#124; user.getStatus() != UserStatus.ACTIVE)` | `RETURN` | Không |
| [I10356](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L176) | `H08254` | `(contact.phone())` | `VARIABLE` | Có |
| [I10357](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L179) | `H08254` | `((user.getPhoneVerifiedAt() == null && !phoneRegistration) &#124;&#124; !contact.phoneVariants().contains(user.getPhoneNumber()))` | `RETURN` | Không |
| [I10358](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L181) | `H08254` | `(!contact.identifier().equalsIgnoreCase(user.getEmail()))` | `RETURN` | Không |
| [I10359](../../src/main/java/org/hlrcs/service/PasswordRules.java#L27) | `H08261` | `(value == null &#124;&#124; value.isBlank() &#124;&#124; value.length() < 6 &#124;&#124; value.getBytes(StandardCharsets.UTF_8).length > 72)` | `THROW` | Không |
| [I10360](../../src/main/java/org/hlrcs/service/PasswordRules.java#L40) | `H08262` | `(!INITIAL_CHANGE.matcher(value).matches())` | `THROW` | Không |
| [I12143](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L106) | `H09220` | `(hasEmail == hasPhone)` | `THROW` | Không |
| [I12144](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L110) | `H09220` | `(contact.phone() != hasPhone)` | `THROW` | Không |
| [I12145](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L113) | `H09220` | `(request.getPassword().getBytes(StandardCharsets.UTF_8).length > 72)` | `THROW` | Không |
| [I12146](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L135) | `H09220` | `(propertyGroupLifecycle != null)` | `TRY` | Không |
| [I12147](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L180) | `H09221` | `(user.getStatus() != UserStatus.ACTIVE)` | `THROW` | Không |
| [I12148](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L236) | `H09223` | `(user == null)` | `VARIABLE` | Có |
| [I12149](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L238) | `H09223` | `(userRepository.existsByEmail(email))` | `THROW` | Không |
| [I12150](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L243) | `H09223` | `(fullName == null &#124;&#124; fullName.isBlank() &#124;&#124; fullName.length() > 255)` | `EXPRESSION_STATEMENT` | Không |
| [I12151](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L262) | `H09223` | `(user.getStatus() != UserStatus.ACTIVE)` | `THROW` | Không |
| [I12152](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L265) | `H09223` | `(propertyGroupLifecycle != null)` | `TRY` | Không |
| [I12153](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L307) | `H09224` | `(request.getCookies() != null)` | `ENHANCED_FOR_LOOP` | Không |
| [I12154](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L309) | `H09224` | `(….equals(cookie.getName()))` | `VARIABLE` | Không |
| [I12155](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L333) | `H09225` | `(authentication == null &#124;&#124; !authentication.isAuthenticated() &#124;&#124; ….equals(authentication.getPrincipal()))` | `THROW` | Không |
| [I12156](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L338) | `H09225` | `(authentication.getPrincipal() instanceof CustomUserDetails customUserDetails)` | `EXPRESSION_STATEMENT` | Có |
| [I12157](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L359) | `H09226` | `(authentication == null &#124;&#124; !authentication.isAuthenticated() &#124;&#124; ….equals(authentication.getPrincipal()))` | `RETURN` | Không |
| [I12158](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L363) | `H09226` | `(authentication.getPrincipal() instanceof CustomUserDetails customUserDetails)` | `EXPRESSION_STATEMENT` | Có |
| [I12159](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L419) | `H09228` | `(request.getFullName() != null && !request.getFullName().isBlank())` | `EXPRESSION_STATEMENT` | Không |
| [I12160](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L423) | `H09228` | `(request.getPhoneNumber() != null && !request.getPhoneNumber().isBlank())` | `VARIABLE` | Không |
| [I12161](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L425) | `H09228` | `(org.hlrcs.service.PhoneVerificationService.requiresVerification(user, newPhone))` | `EXPRESSION_STATEMENT` | Có |
| [I12162](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L427) | `H09228` | `(!newPhone.equals(org.hlrcs.service.PhoneVerificationService.normalize(user.getPhoneNumber())))` | `EXPRESSION_STATEMENT` | Không |
| [I12163](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L430) | `H09228` | `(userRepository.existsByPhoneNumberInAndUserIdNot(RegistrationContact.parse(newPhone).phoneVariants(), user.getUserId()))` | `THROW` | Không |
| [I12164](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L437) | `H09228` | `(request.getOrganization() != null)` | `EXPRESSION_STATEMENT` | Không |
| [I12165](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L438) | `H09228` | `(request.getPreferredArea() != null)` | `EXPRESSION_STATEMENT` | Không |
| [I12166](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L439) | `H09228` | `(request.getAvatar() != null)` | `EXPRESSION_STATEMENT` | Không |
| [I12167](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L477) | `H09229` | `(avatar.isEmpty())` | `RETURN` | Không |
| [I12168](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L478) | `H09229` | `(!avatar.matches(…))` | `THROW` | Không |
| [I12169](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L483) | `H09229` | `(bytes.length > 2621440)` | `THROW` | Không |
| [I12170](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L489) | `H09229` | `(!valid)` | `THROW` | Không |
| [I12171](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L508) | `H09230` | `(authentication == null &#124;&#124; !(authentication.getPrincipal() instanceof CustomUserDetails principal))` | `THROW` | Không |
| [I12172](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L514) | `H09230` | `(user.getStatus() != UserStatus.ACTIVE &#124;&#124; user.getSessionVersion() != principal.getUser().getSessionVersion())` | `THROW` | Không |
| [I12173](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L518) | `H09230` | `(request.getOldPassword().getBytes(java.nio.charset.StandardCharsets.UTF_8).length > 72 &#124;&#124; !passwordEncoder.matches(request.getOldPassword(), user.getPasswordHash()))` | `THROW` | Không |
| [I12174](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L523) | `H09230` | `(request.getOldPassword().equals(request.getNewPassword()))` | `THROW` | Không |
| [I12175](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L527) | `H09230` | `(user.isPasswordChangeRequired())` | `EXPRESSION_STATEMENT` | Không |
| [I12176](../../src/main/java/org/hlrcs/service/impl/EsmsPhoneOtpProvider.java#L57) | `H09234` | `(!template.contains(…) &#124;&#124; template.indexOf(…) != template.lastIndexOf(…))` | `THROW` | Không |
| [I12177](../../src/main/java/org/hlrcs/service/impl/TwilioPhoneOtpProvider.java#L49) | `H09239` | `(!account.matches(…) &#124;&#124; token.isBlank() &#124;&#124; !service.matches(…))` | `THROW` | Không |
| [I12178](../../src/main/java/org/hlrcs/service/impl/TwilioPhoneOtpProvider.java#L68) | `H09240` | `(checking && response.statusCode() == 404)` | `RETURN` | Không |
| [I12179](../../src/main/java/org/hlrcs/service/impl/TwilioPhoneOtpProvider.java#L69) | `H09240` | `(response.statusCode() == 429)` | `THROW` | Không |
| [I12180](../../src/main/java/org/hlrcs/service/impl/TwilioPhoneOtpProvider.java#L70) | `H09240` | `(response.statusCode() < 200 &#124;&#124; response.statusCode() >= 300)` | `THROW` | Không |
| [I12181](../../src/main/java/org/hlrcs/service/impl/TwilioPhoneOtpProvider.java#L87) | `H09241` | `(!….equals(result.path(…).asString()) &#124;&#124; !sid.matches(…))` | `THROW` | Không |
| [I12182](../../src/main/java/org/hlrcs/service/impl/TwilioPhoneOtpProvider.java#L109) | `H09243` | `(!account.matches(…) &#124;&#124; token.isBlank() &#124;&#124; !messagingService.matches(…))` | `THROW` | Không |
| [I12183](../../src/main/java/org/hlrcs/service/impl/TwilioPhoneOtpProvider.java#L116) | `H09243` | `(!sid.matches(…) &#124;&#124; !java.util.Set.of(…, …, …, …, …).contains(result.path(…).asString(…)))` | `THROW` | Không |
| [I12356](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L74) | `H09819` | `(!previous.getUserId().equals(user.getUserId()))` | `EXPRESSION_STATEMENT` | Không |
| [I12357](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L91) | `H09820` | `(sms != null)` | `EXPRESSION_STATEMENT` | Không |
| [I12363](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L125) | `H09871` | `(user != null)` | `EXPRESSION_STATEMENT` | Không |
| [I12364](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L126) | `H09871` | `(payload == null)` | `EXPRESSION_STATEMENT` | Có |
| [I12365](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L201) | `H09879` | `(item.path(…).asString().equals(…))` | `EXPRESSION_STATEMENT` | Không |
| [I12366](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L288) | `H09885` | `(!commit.await(10, TimeUnit.SECONDS))` | `THROW` | Không |
| [I12367](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L348) | `H09889` | `(stage.equals(…))` | `EXPRESSION_STATEMENT` | Có |
| [I12368](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L351) | `H09889` | `(stage.equals(…))` | `VARIABLE` | Không |
| [I12369](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L409) | `H09893` | `(!decision.equals(…))` | `EXPRESSION_STATEMENT` | Không |
| [I12370](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L476) | `H09898` | `(actor == admin)` | `EXPRESSION_STATEMENT` | Có |

## Callback và lambda

| Mã | Hàm chứa | Tham số | Điểm nhận | Dòng kết thúc |
| --- | --- | --- | --- | --- |
| [L00001 app.js](../../frontend/reference/auth/js/app.js#L70) | `H00046` | `item` | `stored.forEach` | 77 |
| [L00002 app.js](../../frontend/reference/auth/js/app.js#L71) | `H00046` | `acc` | `merged.findIndex` | 71 |
| [L00003 app.js](../../frontend/reference/auth/js/app.js#L71) | `H00046` | `id` | `acc.identifiers?.some` | 71 |
| [L00004 app.js](../../frontend/reference/auth/js/app.js#L167) | — | — | `closeAlertBtn.addEventListener` | 169 |
| [L00005 app.js](../../frontend/reference/auth/js/app.js#L185) | — | — | `identifierInput.addEventListener` | 187 |
| [L00006 app.js](../../frontend/reference/auth/js/app.js#L189) | — | — | `passwordInput.addEventListener` | 191 |
| [L00007 app.js](../../frontend/reference/auth/js/app.js#L194) | — | — | `togglePasswordBtn.addEventListener` | 212 |
| [L00008 app.js](../../frontend/reference/auth/js/app.js#L215) | — | `event` | `form.addEventListener` | 300 |
| [L00009 app.js](../../frontend/reference/auth/js/app.js#L253) | — | — | `setTimeout` | 299 |
| [L00010 app.js](../../frontend/reference/auth/js/app.js#L262) | — | `item` | `systemAccounts.find` | 262 |
| [L00011 app.js](../../frontend/reference/auth/js/app.js#L262) | — | `id` | `item.identifiers.some` | 262 |
| [L00012 app.js](../../frontend/reference/auth/js/app.js#L283) | — | — | `setTimeout` | 298 |
| [L00013 app.js](../../frontend/reference/auth/js/app.js#L324) | `H00050` | — | `setTimeout` | 355 |
| [L00014 app.js](../../frontend/reference/auth/js/app.js#L332) | `H00050` | `item` | `systemAccounts.find` | 332 |
| [L00015 app.js](../../frontend/reference/auth/js/app.js#L332) | `H00050` | `id` | `item.identifiers.some` | 332 |
| [L00016 app.js](../../frontend/reference/auth/js/app.js#L352) | `H00050` | — | `setTimeout` | 354 |
| [L00017 app.js](../../frontend/reference/auth/js/app.js#L368) | `H00051` | — | `setTimeout` | 368 |
| [L00018 app.js](../../frontend/reference/auth/js/app.js#L373) | `H00051` | — | `setTimeout` | 373 |
| [L00019 app.js](../../frontend/reference/auth/js/app.js#L388) | — | — | `btnQuickLoginUser?.addEventListener` | 390 |
| [L00020 app.js](../../frontend/reference/auth/js/app.js#L392) | — | — | `btnFillUser?.addEventListener` | 394 |
| [L00021 app.js](../../frontend/reference/auth/js/app.js#L396) | — | — | `btnQuickLoginHost?.addEventListener` | 398 |
| [L00022 app.js](../../frontend/reference/auth/js/app.js#L400) | — | — | `btnFillHost?.addEventListener` | 402 |
| [L00023 app.js](../../frontend/reference/auth/js/app.js#L404) | — | — | `btnQuickLoginHostB?.addEventListener` | 406 |
| [L00024 app.js](../../frontend/reference/auth/js/app.js#L413) | — | — | `btnQuickLoginStaff?.addEventListener` | 415 |
| [L00025 app.js](../../frontend/reference/auth/js/app.js#L417) | — | — | `btnFillStaff?.addEventListener` | 419 |
| [L00026 app.js](../../frontend/reference/auth/js/app.js#L421) | — | — | `btnQuickLoginStaffB?.addEventListener` | 423 |
| [L00027 app.js](../../frontend/reference/auth/js/app.js#L424) | — | — | `document.getElementById(…)?.addEventListener` | 426 |
| [L00028 app.js](../../frontend/reference/auth/js/app.js#L427) | — | — | `document.getElementById(…)?.addEventListener` | 429 |
| [L00029 register.js](../../frontend/reference/auth/js/register.js#L81) | — | — | `registerCloseAlertBtn.addEventListener` | 83 |
| [L00030 register.js](../../frontend/reference/auth/js/register.js#L99) | — | `input` | `[fullNameInput, registerIdentifierInput, registerPasswordInput, confirmPasswordInput].forEach` | 105 |
| [L00031 register.js](../../frontend/reference/auth/js/register.js#L101) | — | — | `input.addEventListener` | 103 |
| [L00032 register.js](../../frontend/reference/auth/js/register.js#L108) | — | — | `agreeTermsCheckbox.addEventListener` | 110 |
| [L00033 register.js](../../frontend/reference/auth/js/register.js#L115) | — | — | `toggleRegisterPasswordBtn.addEventListener` | 133 |
| [L00034 register.js](../../frontend/reference/auth/js/register.js#L138) | — | `event` | `registerForm.addEventListener` | 266 |
| [L00035 register.js](../../frontend/reference/auth/js/register.js#L210) | — | — | `setTimeout` | 265 |
| [L00036 register.js](../../frontend/reference/auth/js/register.js#L237) | — | `acc` | `accountsList.findIndex` | 237 |
| [L00037 register.js](../../frontend/reference/auth/js/register.js#L237) | — | `id` | `acc.identifiers?.some` | 237 |
| [L00038 register.js](../../frontend/reference/auth/js/register.js#L255) | — | — | `setTimeout` | 264 |
| [L00099 check-auth-mobile.cjs](../../frontend/scripts/check-auth-mobile.cjs#L19) | `H00065` | — | `page.evaluate` | 19 |
| [L00100 check-auth-mobile.cjs](../../frontend/scripts/check-auth-mobile.cjs#L22) | `H00065` | `input` | `page.locator(…).evaluate` | 31 |
| [L00101 check-auth-mobile.cjs](../../frontend/scripts/check-auth-mobile.cjs#L35) | — | — | `async()=>{const browser=await chromium.launch({channel:…,headless:true});try{const page=await browser.newPage({viewport:{width:390,height:844},isM` | 153 |
| [L00102 check-auth-mobile.cjs](../../frontend/scripts/check-auth-mobile.cjs#L35) | — | `e` | `page.on` | 35 |
| [L00103 check-auth-mobile.cjs](../../frontend/scripts/check-auth-mobile.cjs#L35) | — | `r` | `page.route` | 35 |
| [L00104 check-auth-mobile.cjs](../../frontend/scripts/check-auth-mobile.cjs#L58) | — | — | `page.evaluate` | 58 |
| [L00105 check-auth-mobile.cjs](../../frontend/scripts/check-auth-mobile.cjs#L58) | — | `el` | `active.locator(…).first().evaluate` | 58 |
| [L00106 check-auth-mobile.cjs](../../frontend/scripts/check-auth-mobile.cjs#L58) | — | — | `page.evaluate` | 58 |
| [L00107 check-auth-mobile.cjs](../../frontend/scripts/check-auth-mobile.cjs#L63) | — | — | `page.waitForFunction` | 63 |
| [L00108 check-auth-mobile.cjs](../../frontend/scripts/check-auth-mobile.cjs#L82) | — | — | `page.evaluate` | 82 |
| [L00109 check-auth-mobile.cjs](../../frontend/scripts/check-auth-mobile.cjs#L91) | — | `input` | `signup.locator(…).evaluate` | 91 |
| [L00110 check-auth-mobile.cjs](../../frontend/scripts/check-auth-mobile.cjs#L121) | — | — | `page.evaluate` | 121 |
| [L00111 check-auth-mobile.cjs](../../frontend/scripts/check-auth-mobile.cjs#L124) | — | `error` | `desktop.on` | 124 |
| [L00112 check-auth-mobile.cjs](../../frontend/scripts/check-auth-mobile.cjs#L125) | — | `r` | `desktop.route` | 125 |
| [L00113 check-auth-mobile.cjs](../../frontend/scripts/check-auth-mobile.cjs#L142) | — | — | `desktop.evaluate` | 142 |
| [L00114 check-auth-mobile.cjs](../../frontend/scripts/check-auth-mobile.cjs#L146) | — | — | `desktop.evaluate` | 146 |
| [L00115 check-auth-mobile.cjs](../../frontend/scripts/check-auth-mobile.cjs#L153) | — | `e` | `(async()=>{const browser=await chromium.launch({channel:…,headless:true});try{const page=await browser.newPage({viewport:{width:390,height:844},is` | 153 |
| [L00748 check-profile-mobile.cjs](../../frontend/scripts/check-profile-mobile.cjs#L8) | — | — | `async()=>{const browser=await chromium.launch({channel:…,headless:true});try{const page=await browser.newPage({viewport:{width:390,height:844},has` | 20 |
| [L00749 check-profile-mobile.cjs](../../frontend/scripts/check-profile-mobile.cjs#L8) | — | `e` | `page.on` | 8 |
| [L00750 check-profile-mobile.cjs](../../frontend/scripts/check-profile-mobile.cjs#L9) | — | — | `page.addInitScript` | 9 |
| [L00751 check-profile-mobile.cjs](../../frontend/scripts/check-profile-mobile.cjs#L9) | — | `r` | `page.route` | 9 |
| [L00752 check-profile-mobile.cjs](../../frontend/scripts/check-profile-mobile.cjs#L16) | — | — | `page.evaluate` | 16 |
| [L00753 check-profile-mobile.cjs](../../frontend/scripts/check-profile-mobile.cjs#L16) | — | — | `page.evaluate` | 16 |
| [L00754 check-profile-mobile.cjs](../../frontend/scripts/check-profile-mobile.cjs#L16) | — | `e` | `page.locator(sel).evaluate` | 16 |
| [L00755 check-profile-mobile.cjs](../../frontend/scripts/check-profile-mobile.cjs#L16) | — | — | `page.evaluate` | 16 |
| [L00756 check-profile-mobile.cjs](../../frontend/scripts/check-profile-mobile.cjs#L16) | — | `e` | `page.locator(…).evaluate` | 16 |
| [L00757 check-profile-mobile.cjs](../../frontend/scripts/check-profile-mobile.cjs#L16) | — | — | `page.evaluate` | 16 |
| [L00758 check-profile-mobile.cjs](../../frontend/scripts/check-profile-mobile.cjs#L17) | — | `e` | `page.locator(…).evaluate` | 17 |
| [L00759 check-profile-mobile.cjs](../../frontend/scripts/check-profile-mobile.cjs#L17) | — | `e` | `page.locator(…).evaluate` | 17 |
| [L00760 check-profile-mobile.cjs](../../frontend/scripts/check-profile-mobile.cjs#L20) | — | `e` | `(async()=>{const browser=await chromium.launch({channel:…,headless:true});try{const page=await browser.newPage({viewport:{width:390,height:844},ha` | 20 |
| [L00761 check-profile-phone-otp.cjs](../../frontend/scripts/check-profile-phone-otp.cjs#L11) | — | — | `async()=>{const browser=await chromium.launch({channel:…,headless:true});try{ const page=await browser.newPage({reducedMotion:…}),errors=[];page.o` | 42 |
| [L00762 check-profile-phone-otp.cjs](../../frontend/scripts/check-profile-phone-otp.cjs#L12) | — | `e` | `page.on` | 12 |
| [L00763 check-profile-phone-otp.cjs](../../frontend/scripts/check-profile-phone-otp.cjs#L13) | — | — | `page.addInitScript` | 13 |
| [L00764 check-profile-phone-otp.cjs](../../frontend/scripts/check-profile-phone-otp.cjs#L15) | — | `r` | `page.route` | 21 |
| [L00765 check-profile-phone-otp.cjs](../../frontend/scripts/check-profile-phone-otp.cjs#L26) | — | `e` | `page.locator(…).evaluate` | 26 |
| [L00766 check-profile-phone-otp.cjs](../../frontend/scripts/check-profile-phone-otp.cjs#L27) | — | `e` | `dialog.evaluate` | 27 |
| [L00767 check-profile-phone-otp.cjs](../../frontend/scripts/check-profile-phone-otp.cjs#L40) | — | — | `page.evaluate` | 40 |
| [L00768 check-profile-phone-otp.cjs](../../frontend/scripts/check-profile-phone-otp.cjs#L40) | — | `e` | `page.locator(…).evaluate` | 40 |
| [L00769 check-profile-phone-otp.cjs](../../frontend/scripts/check-profile-phone-otp.cjs#L42) | — | `e` | `(async()=>{const browser=await chromium.launch({channel:…,headless:true});try{ const page=await browser.newPage({reducedMotion:…}),errors=[];page.` | 42 |
| [L00770 check-profile-prototype.cjs](../../frontend/scripts/check-profile-prototype.cjs#L8) | — | — | `async()=>{const browser=await chromium.launch({channel:…,headless:true});try{ let user={userId:52,fullName:…,email:…,phoneNumber:…,role:…,status:…` | 37 |
| [L00771 check-profile-prototype.cjs](../../frontend/scripts/check-profile-prototype.cjs#L10) | — | `e` | `page.on` | 10 |
| [L00772 check-profile-prototype.cjs](../../frontend/scripts/check-profile-prototype.cjs#L11) | — | — | `page.addInitScript` | 11 |
| [L00773 check-profile-prototype.cjs](../../frontend/scripts/check-profile-prototype.cjs#L12) | — | `route` | `page.route` | 22 |
| [L00774 check-profile-prototype.cjs](../../frontend/scripts/check-profile-prototype.cjs#L34) | — | — | `page.evaluate` | 34 |
| [L00775 check-profile-prototype.cjs](../../frontend/scripts/check-profile-prototype.cjs#L34) | — | — | `page.evaluate` | 34 |
| [L00776 check-profile-prototype.cjs](../../frontend/scripts/check-profile-prototype.cjs#L37) | — | `error` | `(async()=>{const browser=await chromium.launch({channel:…,headless:true});try{ let user={userId:52,fullName:…,email:…,phoneNumber:…,role:…,status:` | 37 |
| [L02220 GoogleSignIn.jsx](../../frontend/src/components/GoogleSignIn.jsx#L23) | `H00548` | `resolve, reject` | `Promise` | 45 |
| [L02221 GoogleSignIn.jsx](../../frontend/src/components/GoogleSignIn.jsx#L37) | `H00548` | — | — | 42 |
| [L02222 GoogleSignIn.jsx](../../frontend/src/components/GoogleSignIn.jsx#L68) | `H00550` | — | `useEffect` | 106 |
| [L02223 GoogleSignIn.jsx](../../frontend/src/components/GoogleSignIn.jsx#L73) | `H00550` | `identity` | `loadGoogleIdentity().then` | 98 |
| [L02224 GoogleSignIn.jsx](../../frontend/src/components/GoogleSignIn.jsx#L98) | `H00550` | — | `loadGoogleIdentity().then(identity => { if (!active) return; // Lấy chiều rộng của container để ép iframe của Google giãn 100% const containerWidt` | 100 |
| [L02225 GoogleSignIn.jsx](../../frontend/src/components/GoogleSignIn.jsx#L102) | `H00550` | — | — | 105 |
| [L02226 GoogleSignIn.jsx](../../frontend/src/components/GoogleSignIn.jsx#L122) | `H00550` | — | — | 125 |
| [L02227 GoogleSignIn.jsx](../../frontend/src/components/GoogleSignIn.jsx#L124) | `H00550` | `value` | `setAttempt` | 124 |
| [L02535 PasswordRecoveryDialog.jsx](../../frontend/src/components/PasswordRecoveryDialog.jsx#L30) | `H00692` | — | `useMemo` | 30 |
| [L02536 PasswordRecoveryDialog.jsx](../../frontend/src/components/PasswordRecoveryDialog.jsx#L47) | `H00692` | — | `useEffect` | 47 |
| [L02537 PasswordRecoveryDialog.jsx](../../frontend/src/components/PasswordRecoveryDialog.jsx#L47) | `H00692` | — | `subscribeUiClock` | 47 |
| [L02538 PasswordRecoveryDialog.jsx](../../frontend/src/components/PasswordRecoveryDialog.jsx#L47) | `H00692` | — | — | 47 |
| [L02539 PasswordRecoveryDialog.jsx](../../frontend/src/components/PasswordRecoveryDialog.jsx#L48) | `H00692` | — | `useEffect` | 48 |
| [L02540 PasswordRecoveryDialog.jsx](../../frontend/src/components/PasswordRecoveryDialog.jsx#L80) | `H00695` | `signal` | `run` | 80 |
| [L02541 PasswordRecoveryDialog.jsx](../../frontend/src/components/PasswordRecoveryDialog.jsx#L95) | `H00696` | `signal` | `run` | 95 |
| [L02542 PasswordRecoveryDialog.jsx](../../frontend/src/components/PasswordRecoveryDialog.jsx#L100) | `H00696` | `signal` | `run` | 100 |
| [L02543 PasswordRecoveryDialog.jsx](../../frontend/src/components/PasswordRecoveryDialog.jsx#L110) | `H00692` | — | — | 110 |
| [L02544 PasswordRecoveryDialog.jsx](../../frontend/src/components/PasswordRecoveryDialog.jsx#L113) | `H00692` | `label, index` | `[…, …, …].map` | 113 |
| [L02545 PasswordRecoveryDialog.jsx](../../frontend/src/components/PasswordRecoveryDialog.jsx#L117) | `H00692` | `e` | — | 117 |
| [L02546 PasswordRecoveryDialog.jsx](../../frontend/src/components/PasswordRecoveryDialog.jsx#L117) | `H00692` | `value` | `options.map` | 117 |
| [L02547 PasswordRecoveryDialog.jsx](../../frontend/src/components/PasswordRecoveryDialog.jsx#L118) | `H00692` | `e` | — | 118 |
| [L02548 PasswordRecoveryDialog.jsx](../../frontend/src/components/PasswordRecoveryDialog.jsx#L123) | `H00692` | `e` | — | 123 |
| [L02549 PasswordRecoveryDialog.jsx](../../frontend/src/components/PasswordRecoveryDialog.jsx#L127) | `H00692` | `e` | — | 127 |
| [L02550 PasswordRecoveryDialog.jsx](../../frontend/src/components/PasswordRecoveryDialog.jsx#L127) | `H00692` | — | — | 127 |
| [L02551 PasswordRecoveryDialog.jsx](../../frontend/src/components/PasswordRecoveryDialog.jsx#L127) | `H00692` | `value` | `setShow` | 127 |
| [L02552 PasswordRecoveryDialog.jsx](../../frontend/src/components/PasswordRecoveryDialog.jsx#L128) | `H00692` | `e` | — | 128 |
| [L02564 ProfilePhoneOtp.jsx](../../frontend/src/components/ProfilePhoneOtp.jsx#L51) | `H00710` | — | `useState` | 51 |
| [L02565 ProfilePhoneOtp.jsx](../../frontend/src/components/ProfilePhoneOtp.jsx#L59) | `H00710` | — | `useEffect` | 59 |
| [L02566 ProfilePhoneOtp.jsx](../../frontend/src/components/ProfilePhoneOtp.jsx#L60) | `H00710` | — | `useState` | 60 |
| [L02567 ProfilePhoneOtp.jsx](../../frontend/src/components/ProfilePhoneOtp.jsx#L62) | `H00710` | — | `useEffect` | 80 |
| [L02568 ProfilePhoneOtp.jsx](../../frontend/src/components/ProfilePhoneOtp.jsx#L72) | `H00711` | `el` | `[...dialog.querySelectorAll(…)].filter` | 72 |
| [L02569 ProfilePhoneOtp.jsx](../../frontend/src/components/ProfilePhoneOtp.jsx#L79) | `H00710` | — | `subscribeUiClock` | 79 |
| [L02570 ProfilePhoneOtp.jsx](../../frontend/src/components/ProfilePhoneOtp.jsx#L79) | `H00710` | — | — | 79 |
| [L02571 ProfilePhoneOtp.jsx](../../frontend/src/components/ProfilePhoneOtp.jsx#L111) | `H00714` | — | `requestAnimationFrame` | 111 |
| [L02572 ProfilePhoneOtp.jsx](../../frontend/src/components/ProfilePhoneOtp.jsx#L149) | `H00716` | `previous` | `setTiming` | 149 |
| [L02573 ProfilePhoneOtp.jsx](../../frontend/src/components/ProfilePhoneOtp.jsx#L162) | `H00710` | `_, index` | `Array.from` | 162 |
| [L02574 ProfilePhoneOtp.jsx](../../frontend/src/components/ProfilePhoneOtp.jsx#L163) | `H00710` | `event` | — | 163 |
| [L02575 ProfilePhoneOtp.jsx](../../frontend/src/components/ProfilePhoneOtp.jsx#L164) | `H00710` | — | — | 164 |
| [L02576 ProfilePhoneOtp.jsx](../../frontend/src/components/ProfilePhoneOtp.jsx#L164) | `H00710` | — | — | 164 |
| [L02577 ProfilePhoneOtp.jsx](../../frontend/src/components/ProfilePhoneOtp.jsx#L164) | `H00710` | `event` | — | 164 |
| [L02578 ProfilePhoneOtp.jsx](../../frontend/src/components/ProfilePhoneOtp.jsx#L165) | `H00710` | `event` | — | 165 |
| [L02579 ProfilePhoneOtp.jsx](../../frontend/src/components/ProfilePhoneOtp.jsx#L176) | `H00710` | — | — | 176 |
| [L05591 AuthContext.jsx](../../frontend/src/context/AuthContext.jsx#L31) | `H01879` | — | `useEffect` | 31 |
| [L05592 AuthContext.jsx](../../frontend/src/context/AuthContext.jsx#L57) | `H01880` | — | `requestAnimationFrame` | 57 |
| [L05593 AuthContext.jsx](../../frontend/src/context/AuthContext.jsx#L59) | `H01879` | — | `useEffect` | 59 |
| [L05594 AuthContext.jsx](../../frontend/src/context/AuthContext.jsx#L59) | `H01879` | — | — | 59 |
| [L05595 AuthContext.jsx](../../frontend/src/context/AuthContext.jsx#L61) | `H01879` | — | `useEffect` | 69 |
| [L05596 AuthContext.jsx](../../frontend/src/context/AuthContext.jsx#L68) | `H01879` | — | — | 68 |
| [L05597 AuthContext.jsx](../../frontend/src/context/AuthContext.jsx#L71) | `H01879` | — | `useEffect` | 90 |
| [L05598 AuthContext.jsx](../../frontend/src/context/AuthContext.jsx#L77) | `H01879` | — | — | 77 |
| [L05599 AuthContext.jsx](../../frontend/src/context/AuthContext.jsx#L84) | `H01879` | `data` | `authApi.me(controller.signal).then` | 84 |
| [L05600 AuthContext.jsx](../../frontend/src/context/AuthContext.jsx#L84) | `H01879` | `error` | `authApi.me(controller.signal).then(data => {if(current())setUser(data);}).catch` | 88 |
| [L05601 AuthContext.jsx](../../frontend/src/context/AuthContext.jsx#L88) | `H01879` | — | `authApi.me(controller.signal).then(data => {if(current())setUser(data);}).catch(error => { if (!current()) return; if ([401, 403].includes(error.s` | 88 |
| [L05602 AuthContext.jsx](../../frontend/src/context/AuthContext.jsx#L89) | `H01879` | — | — | 89 |
| [L05603 AuthContext.jsx](../../frontend/src/context/AuthContext.jsx#L163) | `H01890` | `resolve` | `Promise` | 163 |
| [L05604 AuthContext.jsx](../../frontend/src/context/AuthContext.jsx#L175) | `H01889` | — | `execute().finally` | 175 |
| [L05605 AuthContext.jsx](../../frontend/src/context/AuthContext.jsx#L187) | `H01892` | `value` | `setReload` | 187 |
| [L05606 AuthContext.jsx](../../frontend/src/context/AuthContext.jsx#L188) | `H01879` | — | — | 188 |
| [L05737 AuthPage.jsx](../../frontend/src/pages/AuthPage.jsx#L137) | `H01968` | — | `useEffect` | 142 |
| [L05738 AuthPage.jsx](../../frontend/src/pages/AuthPage.jsx#L145) | `H01968` | — | `useEffect` | 149 |
| [L05739 AuthPage.jsx](../../frontend/src/pages/AuthPage.jsx#L147) | `H01968` | — | `setTimeout` | 147 |
| [L05740 AuthPage.jsx](../../frontend/src/pages/AuthPage.jsx#L148) | `H01968` | — | — | 148 |
| [L05741 AuthPage.jsx](../../frontend/src/pages/AuthPage.jsx#L152) | `H01968` | — | `useEffect` | 160 |
| [L05742 AuthPage.jsx](../../frontend/src/pages/AuthPage.jsx#L154) | `H01968` | — | `setTimeout` | 158 |
| [L05743 AuthPage.jsx](../../frontend/src/pages/AuthPage.jsx#L157) | `H01968` | `previous` | `setRegErrors` | 157 |
| [L05744 AuthPage.jsx](../../frontend/src/pages/AuthPage.jsx#L159) | `H01968` | — | — | 159 |
| [L05745 AuthPage.jsx](../../frontend/src/pages/AuthPage.jsx#L162) | `H01968` | — | `useEffect` | 164 |
| [L05746 AuthPage.jsx](../../frontend/src/pages/AuthPage.jsx#L271) | `H01973` | `previous` | `setRegErrors` | 271 |
| [L05747 AuthPage.jsx](../../frontend/src/pages/AuthPage.jsx#L282) | `H01973` | `previous` | `setRegErrors` | 282 |
| [L05748 AuthPage.jsx](../../frontend/src/pages/AuthPage.jsx#L298) | `H01974` | `previous` | `setRegErrors` | 298 |
| [L05749 AuthPage.jsx](../../frontend/src/pages/AuthPage.jsx#L304) | `H01974` | `previous` | `setRegErrors` | 304 |
| [L05750 AuthPage.jsx](../../frontend/src/pages/AuthPage.jsx#L312) | `H01974` | `previous` | `setRegErrors` | 312 |
| [L05751 AuthPage.jsx](../../frontend/src/pages/AuthPage.jsx#L521) | `H01968` | `e` | — | 525 |
| [L05752 AuthPage.jsx](../../frontend/src/pages/AuthPage.jsx#L523) | `H01968` | `prev` | `setLoginErrors` | 523 |
| [L05753 AuthPage.jsx](../../frontend/src/pages/AuthPage.jsx#L550) | `H01968` | `e` | — | 554 |
| [L05754 AuthPage.jsx](../../frontend/src/pages/AuthPage.jsx#L552) | `H01968` | `prev` | `setLoginErrors` | 552 |
| [L05755 AuthPage.jsx](../../frontend/src/pages/AuthPage.jsx#L559) | `H01968` | — | — | 559 |
| [L05756 AuthPage.jsx](../../frontend/src/pages/AuthPage.jsx#L577) | `H01968` | `e` | — | 577 |
| [L05757 AuthPage.jsx](../../frontend/src/pages/AuthPage.jsx#L584) | `H01968` | — | — | 584 |
| [L05758 AuthPage.jsx](../../frontend/src/pages/AuthPage.jsx#L635) | `H01968` | `[label, email, password]` | `DEMO_ACCOUNTS.map` | 650 |
| [L05759 AuthPage.jsx](../../frontend/src/pages/AuthPage.jsx#L640) | `H01968` | — | — | 645 |
| [L05760 AuthPage.jsx](../../frontend/src/pages/AuthPage.jsx#L708) | `H01968` | `e` | — | 712 |
| [L05761 AuthPage.jsx](../../frontend/src/pages/AuthPage.jsx#L710) | `H01968` | `prev` | `setRegErrors` | 710 |
| [L05762 AuthPage.jsx](../../frontend/src/pages/AuthPage.jsx#L741) | `H01968` | `e` | — | 749 |
| [L05763 AuthPage.jsx](../../frontend/src/pages/AuthPage.jsx#L747) | `H01968` | `prev` | `setRegErrors` | 747 |
| [L05764 AuthPage.jsx](../../frontend/src/pages/AuthPage.jsx#L784) | `H01968` | `event` | — | 787 |
| [L05765 AuthPage.jsx](../../frontend/src/pages/AuthPage.jsx#L786) | `H01968` | `previous` | `setRegErrors` | 786 |
| [L05766 AuthPage.jsx](../../frontend/src/pages/AuthPage.jsx#L788) | `H01968` | `event` | — | 794 |
| [L05767 AuthPage.jsx](../../frontend/src/pages/AuthPage.jsx#L828) | `H01968` | `e` | — | 832 |
| [L05768 AuthPage.jsx](../../frontend/src/pages/AuthPage.jsx#L830) | `H01968` | `prev` | `setRegErrors` | 830 |
| [L05769 AuthPage.jsx](../../frontend/src/pages/AuthPage.jsx#L837) | `H01968` | — | — | 837 |
| [L05770 AuthPage.jsx](../../frontend/src/pages/AuthPage.jsx#L870) | `H01968` | `e` | — | 874 |
| [L05771 AuthPage.jsx](../../frontend/src/pages/AuthPage.jsx#L872) | `H01968` | `prev` | `setRegErrors` | 872 |
| [L05772 AuthPage.jsx](../../frontend/src/pages/AuthPage.jsx#L879) | `H01968` | — | — | 879 |
| [L05773 AuthPage.jsx](../../frontend/src/pages/AuthPage.jsx#L900) | `H01968` | `e` | — | 903 |
| [L05774 AuthPage.jsx](../../frontend/src/pages/AuthPage.jsx#L902) | `H01968` | `prev` | `setRegErrors` | 902 |
| [L05775 AuthPage.jsx](../../frontend/src/pages/AuthPage.jsx#L1036) | `H01968` | — | — | 1036 |
| [L05776 AuthPage.jsx](../../frontend/src/pages/AuthPage.jsx#L1036) | `H01968` | `identifier` | — | 1036 |
| [L05965 InitialPasswordPage.jsx](../../frontend/src/pages/InitialPasswordPage.jsx#L44) | `H02040` | — | `useEffect` | 44 |
| [L05966 InitialPasswordPage.jsx](../../frontend/src/pages/InitialPasswordPage.jsx#L53) | `H02041` | `current` | `setValues` | 53 |
| [L05967 InitialPasswordPage.jsx](../../frontend/src/pages/InitialPasswordPage.jsx#L54) | `H02041` | `current` | `setErrors` | 54 |
| [L05968 InitialPasswordPage.jsx](../../frontend/src/pages/InitialPasswordPage.jsx#L108) | `H02040` | `event` | — | 108 |
| [L05969 InitialPasswordPage.jsx](../../frontend/src/pages/InitialPasswordPage.jsx#L111) | `H02040` | `event` | — | 111 |
| [L05970 InitialPasswordPage.jsx](../../frontend/src/pages/InitialPasswordPage.jsx#L116) | `H02040` | `event` | — | 116 |
| [L05971 InitialPasswordPage.jsx](../../frontend/src/pages/InitialPasswordPage.jsx#L121) | `H02040` | — | — | 121 |
| [L05972 InitialPasswordPage.jsx](../../frontend/src/pages/InitialPasswordPage.jsx#L121) | `H02040` | `done` | `logout().then` | 121 |
| [L06106 ProfilePage.jsx](../../frontend/src/pages/ProfilePage.jsx#L58) | `H02054` | — | `useEffect` | 60 |
| [L06107 ProfilePage.jsx](../../frontend/src/pages/ProfilePage.jsx#L63) | `H02054` | — | `useState` | 63 |
| [L06108 ProfilePage.jsx](../../frontend/src/pages/ProfilePage.jsx#L65) | `H02054` | — | `useEffect` | 65 |
| [L06109 ProfilePage.jsx](../../frontend/src/pages/ProfilePage.jsx#L67) | `H02054` | — | `useEffect` | 67 |
| [L06110 ProfilePage.jsx](../../frontend/src/pages/ProfilePage.jsx#L67) | `H02054` | — | `requestAnimationFrame` | 67 |
| [L06111 ProfilePage.jsx](../../frontend/src/pages/ProfilePage.jsx#L69) | `H02054` | — | `useEffect` | 79 |
| [L06112 ProfilePage.jsx](../../frontend/src/pages/ProfilePage.jsx#L78) | `H02054` | — | — | 78 |
| [L06113 ProfilePage.jsx](../../frontend/src/pages/ProfilePage.jsx#L91) | `H02056` | — | `requestAnimationFrame` | 91 |
| [L06114 ProfilePage.jsx](../../frontend/src/pages/ProfilePage.jsx#L109) | `H02058` | — | `requestAnimationFrame` | 109 |
| [L06115 ProfilePage.jsx](../../frontend/src/pages/ProfilePage.jsx#L158) | `H02061` | `resolve, reject` | `Promise` | 158 |
| [L06116 ProfilePage.jsx](../../frontend/src/pages/ProfilePage.jsx#L158) | `H02061` | — | — | 158 |
| [L06117 ProfilePage.jsx](../../frontend/src/pages/ProfilePage.jsx#L158) | `H02061` | — | — | 158 |
| [L06118 ProfilePage.jsx](../../frontend/src/pages/ProfilePage.jsx#L212) | `H02066` | — | `requestAnimationFrame` | 215 |
| [L06119 ProfilePage.jsx](../../frontend/src/pages/ProfilePage.jsx#L232) | `H02067` | `value` | `setAccountMenuOpen` | 232 |
| [L06120 ProfilePage.jsx](../../frontend/src/pages/ProfilePage.jsx#L233) | `H02067` | `previous` | `setEyes` | 233 |
| [L06121 ProfilePage.jsx](../../frontend/src/pages/ProfilePage.jsx#L244) | `H02068` | `previous` | `setPasswords` | 244 |
| [L06122 ProfilePage.jsx](../../frontend/src/pages/ProfilePage.jsx#L244) | `H02068` | `previous` | `setValues` | 244 |
| [L06123 ProfilePage.jsx](../../frontend/src/pages/ProfilePage.jsx#L245) | `H02068` | `previous` | `setErrors` | 245 |
| [L06124 ProfilePage.jsx](../../frontend/src/pages/ProfilePage.jsx#L253) | `H02054` | — | — | 253 |
| [L06125 ProfilePage.jsx](../../frontend/src/pages/ProfilePage.jsx#L253) | `H02054` | — | — | 253 |
| [L06126 ProfilePage.jsx](../../frontend/src/pages/ProfilePage.jsx#L253) | `H02054` | — | — | 253 |
| [L06127 ProfilePage.jsx](../../frontend/src/pages/ProfilePage.jsx#L253) | `H02054` | — | — | 253 |
| [L06128 ProfilePrototype.jsx](../../frontend/src/pages/ProfilePrototype.jsx#L68) | `H02070` | `event` | — | 68 |
| [L07932 auth.js](../../frontend/src/services/auth.js#L86) | `H02659` | — | `response.json().catch` | 86 |
| [L08504 auth-api.test.js](../../frontend/tests/auth-api.test.js#L18) | — | — | `after` | 18 |
| [L08505 auth-api.test.js](../../frontend/tests/auth-api.test.js#L23) | `H03588` | — | — | 23 |
| [L08506 auth-api.test.js](../../frontend/tests/auth-api.test.js#L25) | — | — | `test` | 33 |
| [L08507 auth-api.test.js](../../frontend/tests/auth-api.test.js#L34) | — | — | `test` | 47 |
| [L08508 auth-api.test.js](../../frontend/tests/auth-api.test.js#L37) | — | `url, options` | — | 37 |
| [L08509 auth-api.test.js](../../frontend/tests/auth-api.test.js#L48) | — | — | `test` | 62 |
| [L08510 auth-api.test.js](../../frontend/tests/auth-api.test.js#L55) | — | `error` | `assert.rejects` | 55 |
| [L08511 auth-api.test.js](../../frontend/tests/auth-api.test.js#L59) | — | `error` | `assert.rejects` | 59 |
| [L08512 auth-api.test.js](../../frontend/tests/auth-api.test.js#L63) | — | — | `test` | 70 |
| [L08513 auth-api.test.js](../../frontend/tests/auth-api.test.js#L65) | — | `error` | `assert.rejects` | 65 |
| [L08514 auth-api.test.js](../../frontend/tests/auth-api.test.js#L66) | — | — | — | 66 |
| [L08515 auth-api.test.js](../../frontend/tests/auth-api.test.js#L67) | — | `error` | `assert.rejects` | 67 |
| [L08516 auth-api.test.js](../../frontend/tests/auth-api.test.js#L68) | — | — | — | 68 |
| [L08517 auth-api.test.js](../../frontend/tests/auth-api.test.js#L69) | — | `error` | `assert.rejects` | 69 |
| [L08518 auth-api.test.js](../../frontend/tests/auth-api.test.js#L71) | — | — | `test` | 80 |
| [L08519 auth-api.test.js](../../frontend/tests/auth-api.test.js#L74) | — | — | — | 74 |
| [L08520 auth-api.test.js](../../frontend/tests/auth-api.test.js#L74) | — | `resolve` | `Promise` | 74 |
| [L08521 auth-api.test.js](../../frontend/tests/auth-api.test.js#L78) | — | `error` | `assert.rejects` | 78 |
| [L08522 auth-api.test.js](../../frontend/tests/auth-api.test.js#L82) | — | — | `test` | 93 |
| [L08523 auth-api.test.js](../../frontend/tests/auth-api.test.js#L84) | — | `url, options` | — | 90 |
| [L08524 auth-api.test.js](../../frontend/tests/auth-api.test.js#L91) | — | `error` | `assert.rejects` | 91 |
| [L08525 auth-flip.test.js](../../frontend/tests/auth-flip.test.js#L10) | — | — | `test` | 31 |
| [L08526 auth-flip.test.js](../../frontend/tests/auth-flip.test.js#L33) | — | — | `test` | 42 |
| [L08986 password-recovery.test.js](../../frontend/tests/password-recovery.test.js#L14) | — | — | `beforeEach` | 14 |
| [L08987 password-recovery.test.js](../../frontend/tests/password-recovery.test.js#L15) | — | — | `afterEach` | 15 |
| [L08988 password-recovery.test.js](../../frontend/tests/password-recovery.test.js#L16) | — | — | `test` | 24 |
| [L08989 password-recovery.test.js](../../frontend/tests/password-recovery.test.js#L25) | — | — | `test` | 29 |
| [L08990 password-recovery.test.js](../../frontend/tests/password-recovery.test.js#L30) | — | — | `test` | 35 |
| [L08991 password-recovery.test.js](../../frontend/tests/password-recovery.test.js#L36) | — | — | `test` | 54 |
| [L08992 password-recovery.test.js](../../frontend/tests/password-recovery.test.js#L38) | — | — | — | 38 |
| [L08993 password-recovery.test.js](../../frontend/tests/password-recovery.test.js#L39) | — | `url, options` | — | 43 |
| [L08994 password-recovery.test.js](../../frontend/tests/password-recovery.test.js#L55) | — | — | `test` | 59 |
| [L08995 password-recovery.test.js](../../frontend/tests/password-recovery.test.js#L56) | — | — | — | 56 |
| [L08996 password-recovery.test.js](../../frontend/tests/password-recovery.test.js#L57) | — | `error` | `assert.rejects` | 57 |
| [L08997 password-recovery.test.js](../../frontend/tests/password-recovery.test.js#L58) | — | `error` | `assert.rejects` | 58 |
| [L09623 check-auth-backend.cjs](../../mobile/scripts/check-auth-backend.cjs#L27) | — | — | `async () => { const { authApi } = moduleState.exports; const session = await authApi.login({ email, password }); assert.ok(session.accessToken); c` | 35 |
| [L09624 check-auth-backend.cjs](../../mobile/scripts/check-auth-backend.cjs#L35) | — | `error` | `(async () => { const { authApi } = moduleState.exports; const session = await authApi.login({ email, password }); assert.ok(session.accessToken);` | 35 |
| [L09733 check-profile-backend.cjs](../../mobile/scripts/check-profile-backend.cjs#L14) | — | — | `async()=>{ const api=moduleState.exports.authApi; const session=await api.login({email,password}); const me=await api.me(session.accessToken); con` | 21 |
| [L09734 check-profile-backend.cjs](../../mobile/scripts/check-profile-backend.cjs#L18) | — | `error` | `assert.rejects` | 18 |
| [L09735 check-profile-backend.cjs](../../mobile/scripts/check-profile-backend.cjs#L21) | — | `error` | `(async()=>{ const api=moduleState.exports.authApi; const session=await api.login({email,password}); const me=await api.me(session.accessToken); co` | 21 |
| [L09736 check-profile.cjs](../../mobile/scripts/check-profile.cjs#L10) | — | — | `async () => { const browser = await chromium.launch({ channel: …, headless: true }); try { const page = await browser.newPage({ viewport: { width:` | 60 |
| [L09737 check-profile.cjs](../../mobile/scripts/check-profile.cjs#L15) | — | `error` | `page.on` | 15 |
| [L09738 check-profile.cjs](../../mobile/scripts/check-profile.cjs#L16) | — | `route` | `page.route` | 16 |
| [L09739 check-profile.cjs](../../mobile/scripts/check-profile.cjs#L17) | — | `route` | `page.route` | 27 |
| [L09740 check-profile.cjs](../../mobile/scripts/check-profile.cjs#L44) | — | — | `page.evaluate` | 44 |
| [L09741 check-profile.cjs](../../mobile/scripts/check-profile.cjs#L50) | — | — | `page.evaluate` | 50 |
| [L09742 check-profile.cjs](../../mobile/scripts/check-profile.cjs#L60) | — | `error` | `(async () => { const browser = await chromium.launch({ channel: …, headless: true }); try { const page = await browser.newPage({ viewport: { width` | 60 |
| [L09743 check-profile.cjs](../../mobile/scripts/check-profile.cjs#L60) | — | — | `(async () => { const browser = await chromium.launch({ channel: …, headless: true }); try { const page = await browser.newPage({ viewport: { width` | 60 |
| [L11369 auth-footer.tsx](../../mobile/src/components/auth/auth-footer.tsx#L42) | `H04316` | `{ pressed }` | — | 46 |
| [L11370 auth-header.tsx](../../mobile/src/components/auth/auth-header.tsx#L54) | `H04317` | `{ pressed }` | — | 58 |
| [L11371 auth-header.tsx](../../mobile/src/components/auth/auth-header.tsx#L92) | `H04317` | — | — | 92 |
| [L11372 auth-header.tsx](../../mobile/src/components/auth/auth-header.tsx#L93) | `H04317` | `{ pressed }` | — | 93 |
| [L11373 auth-input.tsx](../../mobile/src/components/auth/auth-input.tsx#L116) | `H04319` | `e` | — | 119 |
| [L11374 auth-input.tsx](../../mobile/src/components/auth/auth-input.tsx#L120) | `H04319` | `e` | — | 123 |
| [L11375 google-sign-in-button.tsx](../../mobile/src/components/auth/google-sign-in-button.tsx#L31) | `H04325` | — | `useEffect` | 34 |
| [L11376 google-sign-in-button.tsx](../../mobile/src/components/auth/google-sign-in-button.tsx#L33) | `H04325` | — | — | 33 |
| [L11377 google-sign-in-button.tsx](../../mobile/src/components/auth/google-sign-in-button.tsx#L97) | `H04325` | `value` | — | 97 |
| [L11378 google-sign-in-button.tsx](../../mobile/src/components/auth/google-sign-in-button.tsx#L100) | `H04325` | `{ pressed }` | — | 100 |
| [L11379 google-sign-in-button.tsx](../../mobile/src/components/auth/google-sign-in-button.tsx#L106) | `H04325` | — | — | 106 |
| [L11380 google-sign-in-button.web.tsx](../../mobile/src/components/auth/google-sign-in-button.web.tsx#L35) | `H04328` | `resolve, reject` | `Promise` | 44 |
| [L11381 google-sign-in-button.web.tsx](../../mobile/src/components/auth/google-sign-in-button.web.tsx#L42) | `H04328` | — | — | 42 |
| [L11382 google-sign-in-button.web.tsx](../../mobile/src/components/auth/google-sign-in-button.web.tsx#L64) | `H04330` | `credential?: string` | `useEffectEvent` | 68 |
| [L11383 google-sign-in-button.web.tsx](../../mobile/src/components/auth/google-sign-in-button.web.tsx#L67) | `H04330` | `error` | `onCredential(credential).catch` | 67 |
| [L11384 google-sign-in-button.web.tsx](../../mobile/src/components/auth/google-sign-in-button.web.tsx#L70) | `H04330` | — | `useEffect` | 80 |
| [L11385 google-sign-in-button.web.tsx](../../mobile/src/components/auth/google-sign-in-button.web.tsx#L74) | `H04330` | `sdk` | `loadIdentity().then` | 78 |
| [L11386 google-sign-in-button.web.tsx](../../mobile/src/components/auth/google-sign-in-button.web.tsx#L78) | `H04330` | `err` | `loadIdentity().then(sdk => { if (!active &#124;&#124; !element) return; sdk.initialize({ client_id: clientId, auto_select: false, callback: ({ credential })` | 78 |
| [L11387 google-sign-in-button.web.tsx](../../mobile/src/components/auth/google-sign-in-button.web.tsx#L79) | `H04330` | — | — | 79 |
| [L11388 google-sign-in-button.web.tsx](../../mobile/src/components/auth/google-sign-in-button.web.tsx#L84) | `H04330` | — | — | 84 |
| [L11389 google-sign-in-button.web.tsx](../../mobile/src/components/auth/google-sign-in-button.web.tsx#L84) | `H04330` | `value` | `setAttempt` | 84 |
| [L11390 login-view.tsx](../../mobile/src/components/auth/login-view.tsx#L90) | `H04335` | `prev` | `setValues` | 90 |
| [L11391 login-view.tsx](../../mobile/src/components/auth/login-view.tsx#L91) | `H04335` | `prev` | `setErrors` | 91 |
| [L11392 login-view.tsx](../../mobile/src/components/auth/login-view.tsx#L235) | `H04334` | `text` | — | 235 |
| [L11393 login-view.tsx](../../mobile/src/components/auth/login-view.tsx#L245) | `H04334` | — | — | 245 |
| [L11394 login-view.tsx](../../mobile/src/components/auth/login-view.tsx#L255) | `H04334` | `text` | — | 255 |
| [L11395 login-view.tsx](../../mobile/src/components/auth/login-view.tsx#L285) | `H04334` | — | — | 285 |
| [L11396 password-input.tsx](../../mobile/src/components/auth/password-input.tsx#L35) | `H04339` | `prev` | `setVisible` | 35 |
| [L11397 password-input.tsx](../../mobile/src/components/auth/password-input.tsx#L46) | `H04338` | `{ pressed }` | — | 50 |
| [L11398 primary-button.tsx](../../mobile/src/components/auth/primary-button.tsx#L59) | `H04340` | `{ pressed }` | — | 64 |
| [L11399 register-view.tsx](../../mobile/src/components/auth/register-view.tsx#L90) | `H04342` | `prev` | `setValues` | 90 |
| [L11400 register-view.tsx](../../mobile/src/components/auth/register-view.tsx#L91) | `H04342` | `prev` | `setErrors` | 96 |
| [L11401 register-view.tsx](../../mobile/src/components/auth/register-view.tsx#L118) | `H04343` | `name` | `fieldOrder.find` | 118 |
| [L11402 register-view.tsx](../../mobile/src/components/auth/register-view.tsx#L230) | `H04341` | `node` | — | 230 |
| [L11403 register-view.tsx](../../mobile/src/components/auth/register-view.tsx#L235) | `H04341` | `text` | — | 235 |
| [L11404 register-view.tsx](../../mobile/src/components/auth/register-view.tsx#L243) | `H04341` | — | — | 243 |
| [L11405 register-view.tsx](../../mobile/src/components/auth/register-view.tsx#L247) | `H04341` | `node` | — | 247 |
| [L11406 register-view.tsx](../../mobile/src/components/auth/register-view.tsx#L252) | `H04341` | `text` | — | 252 |
| [L11407 register-view.tsx](../../mobile/src/components/auth/register-view.tsx#L262) | `H04341` | — | — | 262 |
| [L11408 register-view.tsx](../../mobile/src/components/auth/register-view.tsx#L266) | `H04341` | `node` | — | 266 |
| [L11409 register-view.tsx](../../mobile/src/components/auth/register-view.tsx#L272) | `H04341` | `text` | — | 272 |
| [L11410 register-view.tsx](../../mobile/src/components/auth/register-view.tsx#L280) | `H04341` | — | — | 280 |
| [L11411 register-view.tsx](../../mobile/src/components/auth/register-view.tsx#L284) | `H04341` | `node` | — | 284 |
| [L11412 register-view.tsx](../../mobile/src/components/auth/register-view.tsx#L289) | `H04341` | `text` | — | 289 |
| [L11413 register-view.tsx](../../mobile/src/components/auth/register-view.tsx#L297) | `H04341` | — | — | 297 |
| [L11414 register-view.tsx](../../mobile/src/components/auth/register-view.tsx#L303) | `H04341` | `node` | — | 303 |
| [L11415 register-view.tsx](../../mobile/src/components/auth/register-view.tsx#L308) | `H04341` | `text` | — | 311 |
| [L11416 register-view.tsx](../../mobile/src/components/auth/register-view.tsx#L310) | `H04341` | `previous` | `setErrors` | 310 |
| [L11417 register-view.tsx](../../mobile/src/components/auth/register-view.tsx#L318) | `H04341` | — | — | 318 |
| [L11418 register-view.tsx](../../mobile/src/components/auth/register-view.tsx#L320) | `H04341` | — | — | 320 |
| [L11419 register-view.tsx](../../mobile/src/components/auth/register-view.tsx#L329) | `H04341` | — | — | 329 |
| [L12872 password-form.tsx](../../mobile/src/components/profile/password-form.tsx#L50) | `H04857` | `previous` | `setForm` | 50 |
| [L12873 password-form.tsx](../../mobile/src/components/profile/password-form.tsx#L51) | `H04857` | `previous` | `setErrors` | 51 |
| [L12874 password-form.tsx](../../mobile/src/components/profile/password-form.tsx#L108) | `H04856` | — | — | 108 |
| [L12875 password-form.tsx](../../mobile/src/components/profile/password-form.tsx#L110) | `H04856` | — | — | 110 |
| [L12876 password-form.tsx](../../mobile/src/components/profile/password-form.tsx#L118) | `H04856` | `value` | — | 118 |
| [L12877 password-form.tsx](../../mobile/src/components/profile/password-form.tsx#L119) | `H04856` | `value` | — | 119 |
| [L12878 password-form.tsx](../../mobile/src/components/profile/password-form.tsx#L120) | `H04856` | `value` | — | 120 |
| [L12879 phone-otp-dialog.tsx](../../mobile/src/components/profile/phone-otp-dialog.tsx#L33) | `H04860` | — | `useState` | 33 |
| [L12880 phone-otp-dialog.tsx](../../mobile/src/components/profile/phone-otp-dialog.tsx#L35) | `H04860` | — | `useEffect` | 35 |
| [L12881 phone-otp-dialog.tsx](../../mobile/src/components/profile/phone-otp-dialog.tsx#L35) | `H04860` | — | `subscribeUiClock` | 35 |
| [L12882 phone-otp-dialog.tsx](../../mobile/src/components/profile/phone-otp-dialog.tsx#L35) | `H04860` | — | — | 35 |
| [L12883 phone-otp-dialog.tsx](../../mobile/src/components/profile/phone-otp-dialog.tsx#L63) | `H04860` | — | — | 63 |
| [L12884 phone-otp-dialog.tsx](../../mobile/src/components/profile/phone-otp-dialog.tsx#L67) | `H04860` | `value` | — | 67 |
| [L12885 phone-otp-dialog.tsx](../../mobile/src/components/profile/phone-otp-dialog.tsx#L70) | `H04860` | — | — | 70 |
| [L12886 phone-otp-dialog.tsx](../../mobile/src/components/profile/phone-otp-dialog.tsx#L71) | `H04860` | — | — | 71 |
| [L12887 private-profile-gate.tsx](../../mobile/src/components/profile/private-profile-gate.tsx#L27) | `H04863` | — | — | 27 |
| [L12888 profile-ui.tsx](../../mobile/src/components/profile/profile-ui.tsx#L32) | `H04864` | — | — | 32 |
| [L12889 profile-ui.tsx](../../mobile/src/components/profile/profile-ui.tsx#L79) | `H04869` | — | — | 79 |
| [L12890 profile-ui.tsx](../../mobile/src/components/profile/profile-ui.tsx#L88) | `H04870` | `value` | `[0, 1].map` | 88 |
| [L13106 auth-context.tsx](../../mobile/src/context/auth-context.tsx#L36) | `H04972` | — | `useState` | 36 |
| [L13107 auth-context.tsx](../../mobile/src/context/auth-context.tsx#L39) | `H04972` | — | `useEffect` | 42 |
| [L13249 auth.ts](../../mobile/src/services/auth.ts#L194) | `H05063` | `key` | `[…, …, …, …].some` | 194 |
| [L13250 auth.ts](../../mobile/src/services/auth.ts#L281) | `H05067` | `...args` | — | 281 |
| [L13251 auth.ts](../../mobile/src/services/auth.ts#L304) | `H05068` | — | `setTimeout` | 304 |
| [L13252 auth.ts](../../mobile/src/services/auth.ts#L313) | `H05068` | — | `response.json().catch` | 313 |
| [L13253 auth.ts](../../mobile/src/services/auth.ts#L556) | — | — | — | 556 |
| [L13254 auth.ts](../../mobile/src/services/auth.ts#L557) | — | `listener: () => void` | — | 560 |
| [L13255 auth.ts](../../mobile/src/services/auth.ts#L559) | — | — | — | 559 |
| [L13256 auth.ts](../../mobile/src/services/auth.ts#L567) | `H05087` | `listener` | `this.listeners.forEach` | 567 |
| [L13257 auth.ts](../../mobile/src/services/auth.ts#L575) | `H05088` | — | `next.catch` | 575 |
| [L13258 auth.ts](../../mobile/src/services/auth.ts#L589) | — | — | — | 589 |
| [L13259 auth.ts](../../mobile/src/services/auth.ts#L590) | — | — | — | 590 |
| [L13260 auth.ts](../../mobile/src/services/auth.ts#L591) | — | — | — | 613 |
| [L13261 auth.ts](../../mobile/src/services/auth.ts#L596) | — | — | `this.storage` | 596 |
| [L13262 auth.ts](../../mobile/src/services/auth.ts#L605) | — | — | `this.storage` | 605 |
| [L13263 auth.ts](../../mobile/src/services/auth.ts#L630) | `H05091` | — | `this.storage` | 630 |
| [L13264 auth.ts](../../mobile/src/services/auth.ts#L647) | `H05092` | `signal, id` | `this.submit` | 665 |
| [L13265 auth.ts](../../mobile/src/services/auth.ts#L650) | `H05092` | — | `this.storage` | 663 |
| [L13266 auth.ts](../../mobile/src/services/auth.ts#L667) | — | `values: LoginValues` | — | 667 |
| [L13267 auth.ts](../../mobile/src/services/auth.ts#L667) | — | `signal` | `this.authenticate` | 667 |
| [L13268 auth.ts](../../mobile/src/services/auth.ts#L668) | — | `idToken: string` | — | 668 |
| [L13269 auth.ts](../../mobile/src/services/auth.ts#L668) | — | `signal` | `this.authenticate` | 668 |
| [L13270 auth.ts](../../mobile/src/services/auth.ts#L669) | — | `attempt: GoogleBrowserAttempt, code: string` | — | 670 |
| [L13271 auth.ts](../../mobile/src/services/auth.ts#L670) | — | `signal` | `this.authenticate` | 670 |
| [L13272 auth.ts](../../mobile/src/services/auth.ts#L671) | — | `values: VerifiedRegisterValues` | — | 671 |
| [L13273 auth.ts](../../mobile/src/services/auth.ts#L671) | — | `signal` | `this.authenticate` | 671 |
| [L13274 auth.ts](../../mobile/src/services/auth.ts#L672) | — | `phone: string` | — | 682 |
| [L13275 auth.ts](../../mobile/src/services/auth.ts#L674) | — | `signal, id` | `this.submit` | 680 |
| [L13276 auth.ts](../../mobile/src/services/auth.ts#L675) | — | — | `this.storage` | 675 |
| [L13277 auth.ts](../../mobile/src/services/auth.ts#L683) | — | `phone: string, code: string` | — | 689 |
| [L13278 auth.ts](../../mobile/src/services/auth.ts#L683) | — | `signal, id` | `this.submit` | 689 |
| [L13279 auth.ts](../../mobile/src/services/auth.ts#L684) | — | — | `this.storage` | 684 |
| [L13280 auth.ts](../../mobile/src/services/auth.ts#L690) | — | `values: ProfileValues` | — | 698 |
| [L13281 auth.ts](../../mobile/src/services/auth.ts#L690) | — | `signal, id` | `this.submit` | 698 |
| [L13282 auth.ts](../../mobile/src/services/auth.ts#L692) | — | — | `this.storage` | 692 |
| [L13283 auth.ts](../../mobile/src/services/auth.ts#L699) | — | `values: PasswordValues` | — | 709 |
| [L13284 auth.ts](../../mobile/src/services/auth.ts#L699) | — | `signal, id` | `this.submit` | 709 |
| [L13285 auth.ts](../../mobile/src/services/auth.ts#L701) | — | — | `this.storage` | 701 |
| [L13286 auth.ts](../../mobile/src/services/auth.ts#L706) | — | — | `this.storage` | 706 |
| [L13287 auth.ts](../../mobile/src/services/auth.ts#L710) | — | — | — | 719 |
| [L13288 auth.ts](../../mobile/src/services/auth.ts#L710) | — | `signal, id` | `this.submit` | 719 |
| [L13289 auth.ts](../../mobile/src/services/auth.ts#L711) | — | — | `this.storage` | 711 |
| [L13290 auth.ts](../../mobile/src/services/auth.ts#L716) | — | — | `this.storage` | 716 |
| [L13734 auth.test.ts](../../mobile/tests/auth.test.ts#L43) | — | — | `test` | 57 |
| [L13735 auth.test.ts](../../mobile/tests/auth.test.ts#L45) | — | `url, options={}` | `service.createAuthApi` | 50 |
| [L13736 auth.test.ts](../../mobile/tests/auth.test.ts#L55) | — | — | `service.createAuthApi` | 55 |
| [L13737 auth.test.ts](../../mobile/tests/auth.test.ts#L63) | `H05838` | `yes, no` | `Promise` | 63 |
| [L13738 auth.test.ts](../../mobile/tests/auth.test.ts#L67) | `H05839` | `resolve` | `Promise` | 67 |
| [L13739 auth.test.ts](../../mobile/tests/auth.test.ts#L128) | — | — | `test` | 154 |
| [L13740 auth.test.ts](../../mobile/tests/auth.test.ts#L133) | — | `url, options` | `service.createAuthApi` | 137 |
| [L13741 auth.test.ts](../../mobile/tests/auth.test.ts#L156) | — | — | `test` | 162 |
| [L13742 auth.test.ts](../../mobile/tests/auth.test.ts#L164) | — | — | `test` | 173 |
| [L13743 auth.test.ts](../../mobile/tests/auth.test.ts#L167) | — | — | `service.createAuthApi` | 167 |
| [L13744 auth.test.ts](../../mobile/tests/auth.test.ts#L175) | — | — | `test` | 189 |
| [L13745 auth.test.ts](../../mobile/tests/auth.test.ts#L178) | — | `url, options = {}` | `service.createAuthApi` | 181 |
| [L13746 auth.test.ts](../../mobile/tests/auth.test.ts#L191) | — | — | `test` | 209 |
| [L13747 auth.test.ts](../../mobile/tests/auth.test.ts#L194) | — | `url, options` | `service.createAuthApi` | 201 |
| [L13748 auth.test.ts](../../mobile/tests/auth.test.ts#L211) | — | — | `test` | 219 |
| [L13749 auth.test.ts](../../mobile/tests/auth.test.ts#L216) | — | — | `service.createAuthApi` | 216 |
| [L13750 auth.test.ts](../../mobile/tests/auth.test.ts#L218) | — | — | `service.createAuthApi` | 218 |
| [L13751 auth.test.ts](../../mobile/tests/auth.test.ts#L221) | — | — | `test` | 232 |
| [L13752 auth.test.ts](../../mobile/tests/auth.test.ts#L223) | — | — | `service.createAuthApi` | 223 |
| [L13753 auth.test.ts](../../mobile/tests/auth.test.ts#L224) | — | `error: unknown` | `assert.rejects` | 231 |
| [L13754 auth.test.ts](../../mobile/tests/auth.test.ts#L234) | — | — | `test` | 250 |
| [L13755 auth.test.ts](../../mobile/tests/auth.test.ts#L236) | — | — | `service.createAuthApi` | 236 |
| [L13756 auth.test.ts](../../mobile/tests/auth.test.ts#L242) | `H05859` | `_resolve, reject` | `Promise` | 244 |
| [L13757 auth.test.ts](../../mobile/tests/auth.test.ts#L243) | `H05859` | — | `options?.signal?.addEventListener` | 243 |
| [L13758 auth.test.ts](../../mobile/tests/auth.test.ts#L252) | — | — | `test` | 267 |
| [L13759 auth.test.ts](../../mobile/tests/auth.test.ts#L255) | — | `url, options = {}` | `service.createAuthApi` | 258 |
| [L13760 auth.test.ts](../../mobile/tests/auth.test.ts#L266) | — | — | `service.createAuthApi` | 266 |
| [L13761 auth.test.ts](../../mobile/tests/auth.test.ts#L269) | — | — | `test` | 278 |
| [L13762 auth.test.ts](../../mobile/tests/auth.test.ts#L280) | — | — | `test` | 297 |
| [L13763 auth.test.ts](../../mobile/tests/auth.test.ts#L284) | — | `token` | — | 284 |
| [L13764 auth.test.ts](../../mobile/tests/auth.test.ts#L293) | — | — | — | 293 |
| [L13765 auth.test.ts](../../mobile/tests/auth.test.ts#L299) | — | — | `test` | 311 |
| [L13766 auth.test.ts](../../mobile/tests/auth.test.ts#L302) | — | — | — | 302 |
| [L13767 auth.test.ts](../../mobile/tests/auth.test.ts#L308) | — | — | — | 308 |
| [L13768 auth.test.ts](../../mobile/tests/auth.test.ts#L313) | — | — | `test` | 332 |
| [L13769 auth.test.ts](../../mobile/tests/auth.test.ts#L318) | — | `_token, value` | — | 318 |
| [L13770 auth.test.ts](../../mobile/tests/auth.test.ts#L327) | — | — | — | 327 |
| [L13771 auth.test.ts](../../mobile/tests/auth.test.ts#L334) | — | — | `test` | 349 |
| [L13772 auth.test.ts](../../mobile/tests/auth.test.ts#L340) | — | — | — | 340 |
| [L13773 auth.test.ts](../../mobile/tests/auth.test.ts#L346) | — | — | — | 346 |
| [L13774 auth.test.ts](../../mobile/tests/auth.test.ts#L351) | — | — | `test` | 361 |
| [L13775 auth.test.ts](../../mobile/tests/auth.test.ts#L356) | — | `token` | — | 356 |
| [L13776 auth.test.ts](../../mobile/tests/auth.test.ts#L363) | — | — | `test` | 377 |
| [L13777 auth.test.ts](../../mobile/tests/auth.test.ts#L369) | — | `token` | — | 369 |
| [L13778 auth.test.ts](../../mobile/tests/auth.test.ts#L379) | — | — | `test` | 389 |
| [L13779 auth.test.ts](../../mobile/tests/auth.test.ts#L384) | — | — | — | 384 |
| [L13780 auth.test.ts](../../mobile/tests/auth.test.ts#L391) | — | — | `test` | 401 |
| [L13781 auth.test.ts](../../mobile/tests/auth.test.ts#L396) | — | — | — | 396 |
| [L13782 auth.test.ts](../../mobile/tests/auth.test.ts#L403) | — | — | `test` | 418 |
| [L13783 auth.test.ts](../../mobile/tests/auth.test.ts#L408) | — | — | — | 408 |
| [L13784 auth.test.ts](../../mobile/tests/auth.test.ts#L420) | — | — | `test` | 448 |
| [L13785 auth.test.ts](../../mobile/tests/auth.test.ts#L450) | — | — | `test` | 465 |
| [L13786 auth.test.ts](../../mobile/tests/auth.test.ts#L452) | — | `url, init` | `service.createAuthApi` | 457 |
| [L13787 auth.test.ts](../../mobile/tests/auth.test.ts#L462) | — | — | `service.createAuthApi` | 462 |
| [L13788 auth.test.ts](../../mobile/tests/auth.test.ts#L467) | — | — | `test` | 473 |
| [L13789 auth.test.ts](../../mobile/tests/auth.test.ts#L469) | — | — | — | 469 |
| [L13790 auth.test.ts](../../mobile/tests/auth.test.ts#L475) | — | — | `test` | 484 |
| [L13791 auth.test.ts](../../mobile/tests/auth.test.ts#L478) | — | — | — | 478 |
| [L13792 auth.test.ts](../../mobile/tests/auth.test.ts#L486) | — | — | `test` | 492 |
| [L13793 auth.test.ts](../../mobile/tests/auth.test.ts#L488) | — | — | `service.createAuthApi` | 488 |
| [L13794 auth.test.ts](../../mobile/tests/auth.test.ts#L490) | — | — | `service.createAuthApi` | 490 |
| [L13795 auth.test.ts](../../mobile/tests/auth.test.ts#L494) | — | — | `test` | 504 |
| [L13796 auth.test.ts](../../mobile/tests/auth.test.ts#L496) | — | `url, init` | `service.createAuthApi` | 501 |
| [L13797 auth.test.ts](../../mobile/tests/auth.test.ts#L505) | — | — | `test` | 510 |
| [L13798 auth.test.ts](../../mobile/tests/auth.test.ts#L511) | — | — | `test` | 516 |
| [L13799 auth.test.ts](../../mobile/tests/auth.test.ts#L513) | — | `values` | — | 513 |
| [L13800 auth.test.ts](../../mobile/tests/auth.test.ts#L517) | — | — | `test` | 525 |
| [L13801 auth.test.ts](../../mobile/tests/auth.test.ts#L519) | — | — | — | 519 |
| [L13802 auth.test.ts](../../mobile/tests/auth.test.ts#L522) | — | — | — | 522 |
| [L13803 auth.test.ts](../../mobile/tests/auth.test.ts#L526) | — | — | `test` | 530 |
| [L13804 auth.test.ts](../../mobile/tests/auth.test.ts#L528) | — | — | — | 528 |
| [L13805 auth.test.ts](../../mobile/tests/auth.test.ts#L531) | — | — | `test` | 542 |
| [L13806 auth.test.ts](../../mobile/tests/auth.test.ts#L534) | — | `url, init` | `service.createAuthApi` | 538 |
| [L13807 auth.test.ts](../../mobile/tests/auth.test.ts#L543) | — | — | `test` | 548 |
| [L13808 auth.test.ts](../../mobile/tests/auth.test.ts#L545) | — | — | — | 545 |
| [L13809 auth.test.ts](../../mobile/tests/auth.test.ts#L550) | — | — | `test` | 567 |
| [L13810 auth.test.ts](../../mobile/tests/auth.test.ts#L557) | — | — | `f.service.createAuthApi` | 557 |
| [L13811 auth.test.ts](../../mobile/tests/auth.test.ts#L559) | — | — | — | 559 |
| [L14145 SecurityConfig.java](../../src/main/java/org/hlrcs/configuration/SecurityConfig.java#L162) | `H06069` | `/*missing*/ cors` | — | 162 |
| [L14146 SecurityConfig.java](../../src/main/java/org/hlrcs/configuration/SecurityConfig.java#L163) | `H06069` | `/*missing*/ csrf` | — | 163 |
| [L14147 SecurityConfig.java](../../src/main/java/org/hlrcs/configuration/SecurityConfig.java#L164) | `H06069` | `/*missing*/ session` | — | 164 |
| [L14148 SecurityConfig.java](../../src/main/java/org/hlrcs/configuration/SecurityConfig.java#L165) | `H06069` | `/*missing*/ ex` | — | 167 |
| [L14149 SecurityConfig.java](../../src/main/java/org/hlrcs/configuration/SecurityConfig.java#L169) | `H06069` | `/*missing*/ auth` | — | 223 |
| [L14197 CustomUserDetailsService.java](../../src/main/java/org/hlrcs/security/CustomUserDetailsService.java#L53) | `H07430` | — | — | 53 |
| [L14198 CustomUserDetailsService.java](../../src/main/java/org/hlrcs/security/CustomUserDetailsService.java#L54) | `H07430` | — | — | 54 |
| [L14199 CustomUserDetailsService.java](../../src/main/java/org/hlrcs/security/CustomUserDetailsService.java#L55) | `H07430` | — | — | 55 |
| [L14200 CustomUserDetailsService.java](../../src/main/java/org/hlrcs/security/CustomUserDetailsService.java#L59) | `H07430` | `/*missing*/ uc` | — | 59 |
| [L14201 CustomUserDetailsService.java](../../src/main/java/org/hlrcs/security/CustomUserDetailsService.java#L60) | `H07430` | `/*missing*/ uc` | — | 60 |
| [L14573 PasswordResetService.java](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L63) | `H08251` | — | — | 63 |
| [L15057 AuthServiceImpl.java](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L271) | `H09223` | `/*missing*/ uc` | — | 271 |
| [L15058 AuthServiceImpl.java](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L272) | `H09223` | `/*missing*/ uc` | — | 272 |
| [L15059 AuthServiceImpl.java](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L345) | `H09225` | — | — | 345 |
| [L15060 AuthServiceImpl.java](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L384) | `H09227` | `/*missing*/ uc` | — | 384 |
| [L15061 AuthServiceImpl.java](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L385) | `H09227` | `/*missing*/ uc` | — | 385 |
| [L15062 AuthServiceImpl.java](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L417) | `H09228` | — | — | 417 |
| [L15063 AuthServiceImpl.java](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L447) | `H09228` | `/*missing*/ uc` | — | 447 |
| [L15064 AuthServiceImpl.java](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L448) | `H09228` | `/*missing*/ uc` | — | 448 |
| [L15065 AuthServiceImpl.java](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L512) | `H09230` | — | — | 512 |
| [L15223 PasswordRecoveryTests.java](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L75) | `H09819` | `/*missing*/ invocation` | — | 76 |
| [L15224 PasswordRecoveryTests.java](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L78) | `H09819` | `/*missing*/ exchange` | — | 86 |
| [L15225 PasswordRecoveryTests.java](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L236) | `H09838` | — | — | 240 |
| [L15226 PasswordRecoveryTests.java](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L243) | `H09838` | `/*missing*/ status` | — | 243 |
| [L15227 PasswordRecoveryTests.java](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L244) | `H09838` | `/*missing*/ status` | — | 244 |
| [L15230 PropertyAssignmentSecurityTests.java](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L251) | `H09883` | — | — | 251 |
| [L15231 PropertyAssignmentSecurityTests.java](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L252) | `H09883` | — | — | 252 |
| [L15232 PropertyAssignmentSecurityTests.java](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L253) | `H09883` | — | — | 253 |
| [L15233 PropertyAssignmentSecurityTests.java](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L254) | `H09883` | — | — | 254 |
| [L15234 PropertyAssignmentSecurityTests.java](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L258) | `H09883` | — | — | 258 |
| [L15235 PropertyAssignmentSecurityTests.java](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L259) | `H09883` | — | — | 259 |
| [L15236 PropertyAssignmentSecurityTests.java](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L270) | `H09884` | — | — | 270 |
| [L15237 PropertyAssignmentSecurityTests.java](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L270) | `H09884` | `/*missing*/ status` | — | 270 |
| [L15238 PropertyAssignmentSecurityTests.java](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L274) | `H09884` | — | — | 274 |
| [L15239 PropertyAssignmentSecurityTests.java](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L274) | `H09884` | `/*missing*/ status` | — | 274 |
| [L15240 PropertyAssignmentSecurityTests.java](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L288) | `H09885` | — | — | 288 |
| [L15241 PropertyAssignmentSecurityTests.java](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L288) | `H09885` | `/*missing*/ status` | — | 288 |
| [L15242 PropertyAssignmentSecurityTests.java](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L290) | `H09885` | — | — | 290 |
| [L15243 PropertyAssignmentSecurityTests.java](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L290) | `H09885` | — | — | 290 |
| [L15244 PropertyAssignmentSecurityTests.java](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L299) | `H09886` | — | — | 299 |
| [L15245 PropertyAssignmentSecurityTests.java](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L299) | `H09886` | — | — | 299 |
| [L15246 PropertyAssignmentSecurityTests.java](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L299) | `H09886` | — | — | 299 |
| [L15247 PropertyAssignmentSecurityTests.java](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L299) | `H09886` | — | — | 299 |
| [L15248 PropertyAssignmentSecurityTests.java](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L477) | `H09898` | `/*missing*/ status` | — | 477 |
| [L15249 PropertyAssignmentSecurityTests.java](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L480) | `H09898` | — | — | 480 |
| [L15250 PropertyAssignmentSecurityTests.java](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L480) | `H09898` | `/*missing*/ status` | — | 480 |
| [L15779 EsmsPhoneOtpProviderTests.java](../../src/test/java/org/hlrcs/service/impl/EsmsPhoneOtpProviderTests.java#L32) | `H10486` | `/*missing*/ exchange` | — | 36 |
| [L15780 EsmsPhoneOtpProviderTests.java](../../src/test/java/org/hlrcs/service/impl/EsmsPhoneOtpProviderTests.java#L59) | `H10489` | — | — | 59 |
| [L15781 EsmsPhoneOtpProviderTests.java](../../src/test/java/org/hlrcs/service/impl/EsmsPhoneOtpProviderTests.java#L62) | `H10489` | — | — | 62 |
| [L15782 EsmsPhoneOtpProviderTests.java](../../src/test/java/org/hlrcs/service/impl/EsmsPhoneOtpProviderTests.java#L63) | `H10489` | — | — | 63 |
| [L15783 EsmsPhoneOtpProviderTests.java](../../src/test/java/org/hlrcs/service/impl/EsmsPhoneOtpProviderTests.java#L64) | `H10489` | — | — | 64 |
| [L15784 EsmsPhoneOtpProviderTests.java](../../src/test/java/org/hlrcs/service/impl/EsmsPhoneOtpProviderTests.java#L65) | `H10489` | — | — | 65 |
| [L15785 EsmsPhoneOtpProviderTests.java](../../src/test/java/org/hlrcs/service/impl/EsmsPhoneOtpProviderTests.java#L71) | `H10490` | — | — | 71 |
| [L15786 EsmsPhoneOtpProviderTests.java](../../src/test/java/org/hlrcs/service/impl/EsmsPhoneOtpProviderTests.java#L77) | `H10491` | — | — | 77 |
| [L15787 EsmsPhoneOtpProviderTests.java](../../src/test/java/org/hlrcs/service/impl/EsmsPhoneOtpProviderTests.java#L91) | `H10492` | — | — | 91 |
| [L15788 EsmsPhoneOtpProviderTests.java](../../src/test/java/org/hlrcs/service/impl/EsmsPhoneOtpProviderTests.java#L93) | `H10492` | `/*missing*/ context` | — | 97 |
| [L15789 EsmsPhoneOtpProviderTests.java](../../src/test/java/org/hlrcs/service/impl/EsmsPhoneOtpProviderTests.java#L98) | `H10492` | `/*missing*/ context` | — | 101 |
| [L15790 EsmsPhoneOtpProviderTests.java](../../src/test/java/org/hlrcs/service/impl/EsmsPhoneOtpProviderTests.java#L102) | `H10492` | `/*missing*/ context` | — | 106 |
| [L15791 EsmsPhoneOtpProviderTests.java](../../src/test/java/org/hlrcs/service/impl/EsmsPhoneOtpProviderTests.java#L105) | `H10492` | — | — | 105 |

## Tham số truyền giữa các hàm

Chọn các lời gọi nội bộ phân giải được hoặc thao tác lưu, phát sự kiện và điều hướng. Không ghi giá trị literal của đối số.

| Trong hàm | Điểm gọi | Đối số rút gọn |
| --- | --- | --- |
| H00050 | [setError](../../frontend/reference/auth/js/app.js#L315) | `…` |
| H00050 | [setError](../../frontend/reference/auth/js/app.js#L316) | `…` |
| H00050 | [showAlert](../../frontend/reference/auth/js/app.js#L317) | `…` |
| H00050 | [getSystemAccounts](../../frontend/reference/auth/js/app.js#L330) | — |
| H00050 | [showAlert](../../frontend/reference/auth/js/app.js#L336) | `…, …` |
| H00050 | [showAlert](../../frontend/reference/auth/js/app.js#L343) | `…, …` |
| H00051 | [setError](../../frontend/reference/auth/js/app.js#L376) | `…` |
| H00051 | [setError](../../frontend/reference/auth/js/app.js#L377) | `…` |
| H00051 | [showAlert](../../frontend/reference/auth/js/app.js#L378) | `…, …` |
| H00548 | [fail](../../frontend/src/components/GoogleSignIn.jsx#L39) | — |
| H00550 | [loadGoogleIdentity](../../frontend/src/components/GoogleSignIn.jsx#L73) | — |
| H00692 | [passwordRecoveryApi](../../frontend/src/components/PasswordRecoveryDialog.jsx#L30) | `profile` |
| H00692 | [recoveryContacts](../../frontend/src/components/PasswordRecoveryDialog.jsx#L31) | `user` |
| H00692 | [subscribeUiClock](../../frontend/src/components/PasswordRecoveryDialog.jsx#L47) | `() => setNow(Date.now()), 1000` |
| H00692 | [stopUiClock](../../frontend/src/components/PasswordRecoveryDialog.jsx#L47) | `timer` |
| H00692 | [recoveryIdentifier](../../frontend/src/components/PasswordRecoveryDialog.jsx#L52) | `identifier` |
| H00695 | [run](../../frontend/src/components/PasswordRecoveryDialog.jsx#L80) | `…, async signal => { const result = await api.send(contact, signal); setSent(result); setCode(…); setProof(null); setNow(Date.now()); setStep(…); }` |
| H00695 | [api.send](../../frontend/src/components/PasswordRecoveryDialog.jsx#L80) | `contact, signal` |
| H00696 | [send](../../frontend/src/components/PasswordRecoveryDialog.jsx#L92) | — |
| H00696 | [run](../../frontend/src/components/PasswordRecoveryDialog.jsx#L95) | `…, async signal => { setProof(await api.verify(contact, code, signal)); setCode(…); setNow(Date.now()); setStep(…); }` |
| H00696 | [passwordErrors](../../frontend/src/components/PasswordRecoveryDialog.jsx#L97) | `password, confirm` |
| H00696 | [getToken](../../frontend/src/components/PasswordRecoveryDialog.jsx#L99) | — |
| H00696 | [run](../../frontend/src/components/PasswordRecoveryDialog.jsx#L100) | `…, async signal => { await api.confirm(contact, proof.verificationToken, password, signal); if (profile && getToken() !== passwordSession) return; se` |
| H00696 | [getToken](../../frontend/src/components/PasswordRecoveryDialog.jsx#L100) | — |
| H00710 | [getToken](../../frontend/src/components/ProfilePhoneOtp.jsx#L57) | — |
| H00710 | [subscribeUiClock](../../frontend/src/components/ProfilePhoneOtp.jsx#L79) | `()=>setNow(Date.now()), 1000` |
| H00710 | [stopUiClock](../../frontend/src/components/ProfilePhoneOtp.jsx#L79) | `timer` |
| H00710 | [displayPhone](../../frontend/src/components/ProfilePhoneOtp.jsx#L157) | `challenge.phoneNumber` |
| H00710 | [edit](../../frontend/src/components/ProfilePhoneOtp.jsx#L163) | `event.target.value, pos` |
| H00710 | [selectPosition](../../frontend/src/components/ProfilePhoneOtp.jsx#L165) | `Math.max(0,Math.min(5,Math.floor((event.clientX-rect.left)/(rect.width/6))))` |
| H00710 | [clock](../../frontend/src/components/ProfilePhoneOtp.jsx#L168) | `remaining` |
| H00710 | [clock](../../frontend/src/components/ProfilePhoneOtp.jsx#L172) | `retry` |
| H00712 | [digits](../../frontend/src/components/ProfilePhoneOtp.jsx#L91) | `value` |
| H00714 | [digits](../../frontend/src/components/ProfilePhoneOtp.jsx#L107) | `event.clipboardData.getData(…)` |
| H00714 | [digits](../../frontend/src/components/ProfilePhoneOtp.jsx#L109) | `code.slice(0,start)+text+code.slice(end)` |
| H00714 | [edit](../../frontend/src/components/ProfilePhoneOtp.jsx#L110) | `next, position` |
| H00715 | [edit](../../frontend/src/components/ProfilePhoneOtp.jsx#L122) | `…, 0` |
| H00715 | [authApi.sendPhoneOtp](../../frontend/src/components/ProfilePhoneOtp.jsx#L124) | `challenge.phoneNumber` |
| H00716 | [authApi.verifyPhoneOtp](../../frontend/src/components/ProfilePhoneOtp.jsx#L142) | `challenge.phoneNumber, code` |
| H00716 | [getToken](../../frontend/src/components/ProfilePhoneOtp.jsx#L143) | — |
| H01879 | [startCommunityRealtime](../../frontend/src/context/AuthContext.jsx#L31) | `user?.userId` |
| H01879 | [confirmLogout.current](../../frontend/src/context/AuthContext.jsx#L59) | `false` |
| H01879 | [getToken](../../frontend/src/context/AuthContext.jsx#L74) | — |
| H01879 | [authApi.me](../../frontend/src/context/AuthContext.jsx#L84) | `controller.signal` |
| H01879 | [current](../../frontend/src/context/AuthContext.jsx#L84) | — |
| H01879 | [current](../../frontend/src/context/AuthContext.jsx#L85) | — |
| H01879 | [clearToken](../../frontend/src/context/AuthContext.jsx#L86) | — |
| H01879 | [current](../../frontend/src/context/AuthContext.jsx#L88) | — |
| H01879 | [confirmLogout.current](../../frontend/src/context/AuthContext.jsx#L188) | `true` |
| H01881 | [cancelLogout](../../frontend/src/context/AuthContext.jsx#L66) | — |
| H01882 | [getToken](../../frontend/src/context/AuthContext.jsx#L83) | — |
| H01883 | [cancelLogout](../../frontend/src/context/AuthContext.jsx#L98) | — |
| H01883 | [saveToken](../../frontend/src/context/AuthContext.jsx#L98) | `data.accessToken, remember` |
| H01884 | [authApi.login](../../frontend/src/context/AuthContext.jsx#L104) | `values` |
| H01884 | [acceptSession](../../frontend/src/context/AuthContext.jsx#L104) | `data, remember` |
| H01885 | [authApi.googleLogin](../../frontend/src/context/AuthContext.jsx#L110) | `idToken` |
| H01885 | [acceptSession](../../frontend/src/context/AuthContext.jsx#L110) | `data, remember` |
| H01886 | [authApi.register](../../frontend/src/context/AuthContext.jsx#L116) | `values` |
| H01886 | [acceptSession](../../frontend/src/context/AuthContext.jsx#L116) | `data, false` |
| H01887 | [authApi.updateProfile](../../frontend/src/context/AuthContext.jsx#L126) | `values` |
| H01887 | [getToken](../../frontend/src/context/AuthContext.jsx#L127) | — |
| H01888 | [authApi.me](../../frontend/src/context/AuthContext.jsx#L138) | — |
| H01888 | [getToken](../../frontend/src/context/AuthContext.jsx#L139) | — |
| H01889 | [execute](../../frontend/src/context/AuthContext.jsx#L175) | — |
| H01890 | [authApi.logout](../../frontend/src/context/AuthContext.jsx#L169) | — |
| H01890 | [clearToken](../../frontend/src/context/AuthContext.jsx#L170) | — |
| H01891 | [cancelLogout](../../frontend/src/context/AuthContext.jsx#L184) | — |
| H01891 | [clearToken](../../frontend/src/context/AuthContext.jsx#L184) | — |
| H01968 | [useAuth](../../frontend/src/pages/AuthPage.jsx#L72) | — |
| H01968 | [useToast](../../frontend/src/pages/AuthPage.jsx#L73) | — |
| H01968 | [sessionDestination](../../frontend/src/pages/AuthPage.jsx#L168) | `user, location.state?.from` |
| H01968 | [verifyRegistrationOtp](../../frontend/src/pages/AuthPage.jsx#L792) | — |
| H01969 | [navigate](../../frontend/src/pages/AuthPage.jsx#L181) | `…` |
| H01970 | [navigate](../../frontend/src/pages/AuthPage.jsx#L192) | `…` |
| H01973 | [identifierError](../../frontend/src/pages/AuthPage.jsx#L270) | `identifier` |
| H01973 | [authApi.sendRegistrationOtp](../../frontend/src/pages/AuthPage.jsx#L277) | `identifier` |
| H01974 | [authApi.verifyRegistrationOtp](../../frontend/src/pages/AuthPage.jsx#L306) | `regIdentifier.trim(), otpCode` |
| H01975 | [identifierError](../../frontend/src/pages/AuthPage.jsx#L342) | `id` |
| H02040 | [useAuth](../../frontend/src/pages/InitialPasswordPage.jsx#L29) | — |
| H02040 | [update](../../frontend/src/pages/InitialPasswordPage.jsx#L108) | `…, event.target.value` |
| H02040 | [update](../../frontend/src/pages/InitialPasswordPage.jsx#L111) | `…, event.target.value` |
| H02040 | [update](../../frontend/src/pages/InitialPasswordPage.jsx#L116) | `…, event.target.value` |
| H02040 | [navigate](../../frontend/src/pages/InitialPasswordPage.jsx#L121) | `…, {replace: true}` |
| H02042 | [passwordErrors](../../frontend/src/pages/InitialPasswordPage.jsx#L71) | `newPassword, confirmPassword, oldPassword` |
| H02042 | [getToken](../../frontend/src/pages/InitialPasswordPage.jsx#L83) | — |
| H02042 | [authApi.changePassword](../../frontend/src/pages/InitialPasswordPage.jsx#L87) | `{oldPassword, newPassword}` |
| H02042 | [getToken](../../frontend/src/pages/InitialPasswordPage.jsx#L88) | — |
| H02042 | [navigate](../../frontend/src/pages/InitialPasswordPage.jsx#L90) | `…, {replace: true, state: {passwordChanged: true}}` |
| H02054 | [useAuth](../../frontend/src/pages/ProfilePage.jsx#L47) | — |
| H02054 | [useUpcomingViewings](../../frontend/src/pages/ProfilePage.jsx#L52) | — |
| H02054 | [useToast](../../frontend/src/pages/ProfilePage.jsx#L55) | — |
| H02054 | [profileValues](../../frontend/src/pages/ProfilePage.jsx#L63) | `user` |
| H02054 | [profileValues](../../frontend/src/pages/ProfilePage.jsx#L65) | `user` |
| H02058 | [next.delete](../../frontend/src/pages/ProfilePage.jsx#L108) | `…` |
| H02059 | [showErrors](../../frontend/src/pages/ProfilePage.jsx#L127) | `next` |
| H02059 | [normalize](../../frontend/src/pages/ProfilePage.jsx#L137) | `payload.phoneNumber` |
| H02059 | [normalize](../../frontend/src/pages/ProfilePage.jsx#L137) | `user.phoneNumber` |
| H02059 | [authApi.sendPhoneOtp](../../frontend/src/pages/ProfilePage.jsx#L139) | `payload.phoneNumber` |
| H02059 | [fail](../../frontend/src/pages/ProfilePage.jsx#L141) | `error` |
| H02061 | [profileValues](../../frontend/src/pages/ProfilePage.jsx#L159) | `user` |
| H02061 | [fail](../../frontend/src/pages/ProfilePage.jsx#L160) | `error` |
| H02062 | [passwordErrors](../../frontend/src/pages/ProfilePage.jsx#L171) | `passwords.newPassword, passwords.confirmPassword, passwords.oldPassword` |
| H02062 | [showErrors](../../frontend/src/pages/ProfilePage.jsx#L173) | `next` |
| H02063 | [getToken](../../frontend/src/pages/ProfilePage.jsx#L184) | — |
| H02063 | [authApi.changePassword](../../frontend/src/pages/ProfilePage.jsx#L185) | `{oldPassword:passwords.oldPassword,newPassword:passwords.newPassword}` |
| H02063 | [getToken](../../frontend/src/pages/ProfilePage.jsx#L185) | — |
| H02063 | [finishPassword](../../frontend/src/pages/ProfilePage.jsx#L185) | — |
| H02063 | [getToken](../../frontend/src/pages/ProfilePage.jsx#L185) | — |
| H02063 | [fail](../../frontend/src/pages/ProfilePage.jsx#L185) | `error` |
| H02064 | [navigate](../../frontend/src/pages/ProfilePage.jsx#L192) | `…, {replace:true,state:{passwordChanged:true}}` |
| H02065 | [navigate](../../frontend/src/pages/ProfilePage.jsx#L201) | `…, {replace:true}` |
| H02067 | [selectTab](../../frontend/src/pages/ProfilePage.jsx#L225) | `tabButton.dataset.tab` |
| H02067 | [selectTab](../../frontend/src/pages/ProfilePage.jsx#L226) | `…` |
| H02067 | [profileValues](../../frontend/src/pages/ProfilePage.jsx#L228) | `user` |
| H02067 | [profileValues](../../frontend/src/pages/ProfilePage.jsx#L229) | `user` |
| H02067 | [signOut](../../frontend/src/pages/ProfilePage.jsx#L231) | — |
| H02068 | [uploadAvatar](../../frontend/src/pages/ProfilePage.jsx#L242) | `event.target.files?.[0]` |
| H02069 | [saveProfile](../../frontend/src/pages/ProfilePage.jsx#L252) | — |
| H02069 | [validatePassword](../../frontend/src/pages/ProfilePage.jsx#L252) | — |
| H02657 | [clearToken](../../frontend/src/services/auth.js#L38) | — |
| H02659 | [getToken](../../frontend/src/services/auth.js#L61) | — |
| H02659 | [getToken](../../frontend/src/services/auth.js#L78) | — |
| H02659 | [getToken](../../frontend/src/services/auth.js#L87) | — |
| H02659 | [clearToken](../../frontend/src/services/auth.js#L88) | — |
| H02659 | [notifyServiceUpdate](../../frontend/src/services/auth.js#L95) | — |
| H02659 | [getToken](../../frontend/src/services/auth.js#L97) | — |
| H02659 | [readCache.delete](../../frontend/src/services/auth.js#L99) | `readCache.keys().next().value` |
| H02660 | [request](../../frontend/src/services/auth.js#L109) | `…, { method: …, body: data }` |
| H02661 | [request](../../frontend/src/services/auth.js#L115) | `…, { method: …, body: data, authenticated: false }` |
| H02662 | [request](../../frontend/src/services/auth.js#L121) | `…, { method: …, body: { identifier }, authenticated: false, }` |
| H02663 | [request](../../frontend/src/services/auth.js#L129) | `…, { method: …, body: { identifier, code }, authenticated: false, }` |
| H02664 | [request](../../frontend/src/services/auth.js#L137) | `…, { signal }` |
| H02665 | [request](../../frontend/src/services/auth.js#L139) | `…, { method: … }` |
| H02666 | [request](../../frontend/src/services/auth.js#L145) | `…, { method: …, body: data }` |
| H02667 | [request](../../frontend/src/services/auth.js#L151) | `…, { method: …, body: { phoneNumber } }` |
| H02668 | [request](../../frontend/src/services/auth.js#L157) | `…, { method: …, body: { phoneNumber, code } }` |
| H02669 | [request](../../frontend/src/services/auth.js#L163) | `…, {method:…,body:{phoneNumber}}` |
| H02670 | [request](../../frontend/src/services/auth.js#L169) | `…, { method: …, body: data }` |
| H02671 | [request](../../frontend/src/services/auth.js#L175) | `…, { method: …, body: { idToken }, authenticated: false }` |
| H02940 | [recoveryIdentifier](../../frontend/src/services/password-recovery.js#L46) | `user.phoneNumber &#124;&#124; …` |
| H02942 | [request](../../frontend/src/services/password-recovery.js#L66) | `path, { basePath, method: …, body, signal, authenticated: profile }` |
| H02944 | [call](../../frontend/src/services/password-recovery.js#L84) | `…, { identifier }, signal` |
| H02944 | [timestamp](../../frontend/src/services/password-recovery.js#L85) | `data?.resendAt` |
| H02944 | [timestamp](../../frontend/src/services/password-recovery.js#L85) | `data?.expiresAt` |
| H02945 | [call](../../frontend/src/services/password-recovery.js#L98) | `…, { identifier, code }, signal` |
| H02945 | [timestamp](../../frontend/src/services/password-recovery.js#L99) | `data.expiresAt` |
| H02946 | [call](../../frontend/src/services/password-recovery.js#L108) | `…, { identifier, verificationToken, newPassword }, signal` |
| H03587 | [values.delete](../../frontend/tests/auth-api.test.js#L14) | `key` |
| H03911 | [useAuth](../../mobile/src/app/account/security.tsx#L17) | — |
| H04319 | [getBorderColor](../../mobile/src/components/auth/auth-input.tsx#L92) | — |
| H04319 | [getIconColor](../../mobile/src/components/auth/auth-input.tsx#L103) | — |
| H04323 | [useIsCompact](../../mobile/src/components/auth/auth-screen-layout.tsx#L53) | — |
| H04325 | [googleSignInAvailability](../../mobile/src/components/auth/google-sign-in-button.tsx#L26) | — |
| H04326 | [startGoogleBrowser](../../mobile/src/components/auth/google-sign-in-button.tsx#L62) | `controller.signal` |
| H04326 | [requestGoogleIdToken](../../mobile/src/components/auth/google-sign-in-button.tsx#L65) | — |
| H04328 | [identity](../../mobile/src/components/auth/google-sign-in-button.web.tsx#L33) | — |
| H04328 | [identity](../../mobile/src/components/auth/google-sign-in-button.web.tsx#L42) | — |
| H04328 | [fail](../../mobile/src/components/auth/google-sign-in-button.web.tsx#L42) | — |
| H04330 | [loadIdentity](../../mobile/src/components/auth/google-sign-in-button.web.tsx#L74) | — |
| H04332 | [useIsCompact](../../mobile/src/components/auth/hero-illustration.tsx#L20) | — |
| H04334 | [resolveSafeRedirect](../../mobile/src/components/auth/login-view.tsx#L57) | `params.redirect` |
| H04334 | [useAuth](../../mobile/src/components/auth/login-view.tsx#L59) | — |
| H04334 | [handleUpdate](../../mobile/src/components/auth/login-view.tsx#L235) | `…, text` |
| H04334 | [handleUpdate](../../mobile/src/components/auth/login-view.tsx#L255) | `…, text` |
| H04334 | [router.push](../../mobile/src/components/auth/login-view.tsx#L285) | `…` |
| H04336 | [validateLogin](../../mobile/src/components/auth/login-view.tsx#L105) | `values` |
| H04341 | [useAuth](../../mobile/src/components/auth/register-view.tsx#L50) | — |
| H04341 | [handleUpdate](../../mobile/src/components/auth/register-view.tsx#L235) | `…, text` |
| H04341 | [handleUpdate](../../mobile/src/components/auth/register-view.tsx#L252) | `…, text` |
| H04341 | [handleUpdate](../../mobile/src/components/auth/register-view.tsx#L272) | `…, text` |
| H04341 | [handleUpdate](../../mobile/src/components/auth/register-view.tsx#L289) | `…, text` |
| H04341 | [handleSubmit](../../mobile/src/components/auth/register-view.tsx#L297) | — |
| H04341 | [handleSubmit](../../mobile/src/components/auth/register-view.tsx#L318) | — |
| H04341 | [handleSubmit](../../mobile/src/components/auth/register-view.tsx#L320) | `true` |
| H04341 | [handleSubmit](../../mobile/src/components/auth/register-view.tsx#L329) | — |
| H04343 | [validateRegister](../../mobile/src/components/auth/register-view.tsx#L111) | `values` |
| H04343 | [authApi.sendRegistrationOtp](../../mobile/src/components/auth/register-view.tsx#L133) | `values.email` |
| H04343 | [authApi.verifyRegistrationOtp](../../mobile/src/components/auth/register-view.tsx#L139) | `values.email, otp` |
| H04856 | [useAuth](../../mobile/src/components/profile/password-form.tsx#L29) | — |
| H04856 | [save](../../mobile/src/components/profile/password-form.tsx#L108) | — |
| H04856 | [leave](../../mobile/src/components/profile/password-form.tsx#L110) | — |
| H04856 | [update](../../mobile/src/components/profile/password-form.tsx#L118) | `…, value` |
| H04856 | [update](../../mobile/src/components/profile/password-form.tsx#L119) | `…, value` |
| H04856 | [update](../../mobile/src/components/profile/password-form.tsx#L120) | `…, value` |
| H04858 | [validatePasswordChange](../../mobile/src/components/profile/password-form.tsx#L65) | `form, initialChange` |
| H04860 | [useAuth](../../mobile/src/components/profile/phone-otp-dialog.tsx#L31) | — |
| H04860 | [useReducedMotionPreference](../../mobile/src/components/profile/phone-otp-dialog.tsx#L31) | — |
| H04860 | [subscribeUiClock](../../mobile/src/components/profile/phone-otp-dialog.tsx#L35) | `()=>setNow(Date.now()), 1000` |
| H04860 | [stopUiClock](../../mobile/src/components/profile/phone-otp-dialog.tsx#L35) | `timer` |
| H04860 | [resend](../../mobile/src/components/profile/phone-otp-dialog.tsx#L70) | — |
| H04860 | [submit](../../mobile/src/components/profile/phone-otp-dialog.tsx#L71) | — |
| H04863 | [useAuth](../../mobile/src/components/profile/private-profile-gate.tsx#L25) | — |
| H04863 | [router.push](../../mobile/src/components/profile/private-profile-gate.tsx#L27) | `…` |
| H04869 | [useReducedMotionPreference](../../mobile/src/components/profile/profile-ui.tsx#L78) | — |
| H05055 | [validateLogin](../../mobile/src/services/auth.ts#L79) | `values` |
| H05060 | [SecureStore.deleteItemAsync](../../mobile/src/services/auth.ts#L160) | `TOKEN_KEY` |
| H05063 | [record](../../mobile/src/services/auth.ts#L188) | `value` |
| H05063 | [invalidResponse](../../mobile/src/services/auth.ts#L194) | — |
| H05066 | [googleBrowserOrigin](../../mobile/src/services/auth.ts#L255) | — |
| H05068 | [apiBase](../../mobile/src/services/auth.ts#L293) | — |
| H05068 | [abort](../../mobile/src/services/auth.ts#L302) | — |
| H05068 | [controller.abort](../../mobile/src/services/auth.ts#L304) | — |
| H05068 | [record](../../mobile/src/services/auth.ts#L315) | `result` |
| H05068 | [record](../../mobile/src/services/auth.ts#L317) | `result` |
| H05068 | [record](../../mobile/src/services/auth.ts#L317) | `result.data` |
| H05068 | [record](../../mobile/src/services/auth.ts#L325) | `result` |
| H05068 | [record](../../mobile/src/services/auth.ts#L327) | `result` |
| H05068 | [invalidResponse](../../mobile/src/services/auth.ts#L327) | — |
| H05070 | [parseUser](../../mobile/src/services/auth.ts#L348) | `data` |
| H05070 | [record](../../mobile/src/services/auth.ts#L349) | `data` |
| H05070 | [invalidResponse](../../mobile/src/services/auth.ts#L349) | — |
| H05072 | [request](../../mobile/src/services/auth.ts#L372) | `…, …, {phoneNumber:phone}, token, signal` |
| H05072 | [record](../../mobile/src/services/auth.ts#L373) | `data` |
| H05072 | [invalidResponse](../../mobile/src/services/auth.ts#L373) | — |
| H05073 | [request](../../mobile/src/services/auth.ts#L384) | `…, …, {phoneNumber:phone,code}, token, signal` |
| H05073 | [record](../../mobile/src/services/auth.ts#L385) | `data` |
| H05073 | [invalidResponse](../../mobile/src/services/auth.ts#L385) | — |
| H05074 | [validate](../../mobile/src/services/auth.ts#L395) | `validateProfile(values)` |
| H05074 | [validateProfile](../../mobile/src/services/auth.ts#L395) | `values` |
| H05074 | [parseUser](../../mobile/src/services/auth.ts#L396) | `await request(…, …, { fullName: values.fullName.trim(), ...(values.phoneNumber != null ? { phoneNumber: values.phoneNumber.trim() } : {}), ...(val` |
| H05074 | [request](../../mobile/src/services/auth.ts#L396) | `…, …, { fullName: values.fullName.trim(), ...(values.phoneNumber != null ? { phoneNumber: values.phoneNumber.trim() } : {}), ...(values.organization !` |
| H05075 | [validate](../../mobile/src/services/auth.ts#L412) | `validatePasswordChange(values)` |
| H05075 | [validatePasswordChange](../../mobile/src/services/auth.ts#L412) | `values` |
| H05075 | [request](../../mobile/src/services/auth.ts#L413) | `…, …, { oldPassword: values.oldPassword, newPassword: values.newPassword }, token, signal` |
| H05075 | [invalidResponse](../../mobile/src/services/auth.ts#L414) | — |
| H05076 | [parseSession](../../mobile/src/services/auth.ts#L428) | `await request(…, …, { idToken }, undefined, signal)` |
| H05076 | [request](../../mobile/src/services/auth.ts#L428) | `…, …, { idToken }, undefined, signal` |
| H05077 | [request](../../mobile/src/services/auth.ts#L439) | `…, …, undefined, undefined, signal, googleBrowserBase()` |
| H05077 | [googleBrowserBase](../../mobile/src/services/auth.ts#L439) | — |
| H05077 | [record](../../mobile/src/services/auth.ts#L440) | `data` |
| H05077 | [invalidResponse](../../mobile/src/services/auth.ts#L441) | — |
| H05078 | [parseSession](../../mobile/src/services/auth.ts#L454) | `await request(…, …, { id: attempt.id, proof: attempt.proof, code }, undefined, signal, googleBrowserBase())` |
| H05078 | [request](../../mobile/src/services/auth.ts#L454) | `…, …, { id: attempt.id, proof: attempt.proof, code }, undefined, signal, googleBrowserBase()` |
| H05078 | [googleBrowserBase](../../mobile/src/services/auth.ts#L455) | — |
| H05079 | [validate](../../mobile/src/services/auth.ts#L464) | `validateLogin(values)` |
| H05079 | [validateLogin](../../mobile/src/services/auth.ts#L464) | `values` |
| H05079 | [parseSession](../../mobile/src/services/auth.ts#L465) | `await request(…, …, { email: values.email.trim(), password: values.password }, undefined, signal)` |
| H05079 | [request](../../mobile/src/services/auth.ts#L465) | `…, …, { email: values.email.trim(), password: values.password }, undefined, signal` |
| H05080 | [request](../../mobile/src/services/auth.ts#L476) | `…, …, { identifier: email.trim() }, undefined, signal` |
| H05080 | [record](../../mobile/src/services/auth.ts#L477) | `data` |
| H05080 | [invalidResponse](../../mobile/src/services/auth.ts#L477) | — |
| H05081 | [request](../../mobile/src/services/auth.ts#L489) | `…, …, { identifier: email.trim(), code }, undefined, signal` |
| H05081 | [record](../../mobile/src/services/auth.ts#L490) | `data` |
| H05081 | [invalidResponse](../../mobile/src/services/auth.ts#L490) | — |
| H05082 | [validate](../../mobile/src/services/auth.ts#L500) | `validateRegister(values)` |
| H05082 | [validateRegister](../../mobile/src/services/auth.ts#L500) | `values` |
| H05082 | [parseSession](../../mobile/src/services/auth.ts#L501) | `await request(…, …, { fullName: values.fullName.trim(), email: values.email.trim(), password: values.password, verificationToken: values.verificat` |
| H05082 | [request](../../mobile/src/services/auth.ts#L501) | `…, …, { fullName: values.fullName.trim(), email: values.email.trim(), password: values.password, verificationToken: values.verificationToken, role: …,` |
| H05083 | [parseUser](../../mobile/src/services/auth.ts#L513) | `await request(…, …, undefined, token, signal)` |
| H05083 | [request](../../mobile/src/services/auth.ts#L513) | `…, …, undefined, token, signal` |
| H05084 | [request](../../mobile/src/services/auth.ts#L522) | `…, …, undefined, token, signal` |
| H05084 | [invalidResponse](../../mobile/src/services/auth.ts#L523) | — |
| H05091 | [asAuthError](../../mobile/src/services/auth.ts#L628) | `error` |
| H05840 | [load](../../mobile/tests/auth.test.ts#L70) | — |
| H06065 | [passwordEncoder](../../src/main/java/org/hlrcs/configuration/SecurityConfig.java#L89) | — |
| H06067 | [addHttpsOrigin](../../src/main/java/org/hlrcs/configuration/SecurityConfig.java#L112) | `allowedOrigins, contractSigningPublicUrl` |
| H06067 | [addHttpsOrigin](../../src/main/java/org/hlrcs/configuration/SecurityConfig.java#L121) | `allowedOrigins, publicBaseUrl` |
| H06069 | [corsConfigurationSource](../../src/main/java/org/hlrcs/configuration/SecurityConfig.java#L162) | — |
| H06069 | [authenticationProvider](../../src/main/java/org/hlrcs/configuration/SecurityConfig.java#L225) | — |
| H06092 | [registrationOtp.send](../../src/main/java/org/hlrcs/controller/AuthController.java#L56) | `request.identifier()` |
| H06093 | [registrationOtp.verify](../../src/main/java/org/hlrcs/controller/AuthController.java#L70) | `request.identifier(), request.code()` |
| H06094 | [authService.register](../../src/main/java/org/hlrcs/controller/AuthController.java#L84) | `request` |
| H06095 | [authService.login](../../src/main/java/org/hlrcs/controller/AuthController.java#L101) | `request` |
| H06096 | [authService.loginWithGoogle](../../src/main/java/org/hlrcs/controller/AuthController.java#L116) | `request` |
| H06097 | [authService.logout](../../src/main/java/org/hlrcs/controller/AuthController.java#L131) | `request, response` |
| H06098 | [authService.getProfile](../../src/main/java/org/hlrcs/controller/AuthController.java#L145) | — |
| H06099 | [authService.updateProfile](../../src/main/java/org/hlrcs/controller/AuthController.java#L160) | `request` |
| H06100 | [authService.changePassword](../../src/main/java/org/hlrcs/controller/AuthController.java#L175) | `request` |
| H06327 | [service.send](../../src/main/java/org/hlrcs/controller/PasswordResetController.java#L33) | `body.identifier(), null` |
| H06328 | [service.verify](../../src/main/java/org/hlrcs/controller/PasswordResetController.java#L45) | `body.identifier(), body.code(), null` |
| H06329 | [service.confirm](../../src/main/java/org/hlrcs/controller/PasswordResetController.java#L57) | `body.identifier(), body.verificationToken(), body.newPassword(), null` |
| H06330 | [service.send](../../src/main/java/org/hlrcs/controller/PasswordResetController.java#L70) | `body.identifier(), auth.getCurrentUser().getUserId()` |
| H06330 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/controller/PasswordResetController.java#L70) | — |
| H06331 | [service.verify](../../src/main/java/org/hlrcs/controller/PasswordResetController.java#L82) | `body.identifier(), body.code(), auth.getCurrentUser().getUserId()` |
| H06331 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/controller/PasswordResetController.java#L82) | — |
| H06332 | [service.confirm](../../src/main/java/org/hlrcs/controller/PasswordResetController.java#L94) | `body.identifier(), body.verificationToken(), body.newPassword(), auth.getCurrentUser().getUserId()` |
| H06332 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/controller/PasswordResetController.java#L94) | — |
| H07430 | [userRepository.findByEmail](../../src/main/java/org/hlrcs/security/CustomUserDetailsService.java#L52) | `email` |
| H07430 | [userRepository.findByPhoneNumber](../../src/main/java/org/hlrcs/security/CustomUserDetailsService.java#L53) | `email` |
| H07430 | [findAlternatePhone](../../src/main/java/org/hlrcs/security/CustomUserDetailsService.java#L54) | `email` |
| H07430 | [userCapabilityRepository.findByUser_UserIdAndStatus](../../src/main/java/org/hlrcs/security/CustomUserDetailsService.java#L57) | `user.getUserId(), …` |
| H07431 | [RegistrationContact.localPhone](../../src/main/java/org/hlrcs/security/CustomUserDetailsService.java#L75) | `identifier` |
| H07431 | [userRepository.findByPhoneNumber](../../src/main/java/org/hlrcs/security/CustomUserDetailsService.java#L78) | `alternate` |
| H07433 | [verifyToken](../../src/main/java/org/hlrcs/security/GoogleTokenVerifier.java#L54) | `idToken, null` |
| H07438 | [getJwtFromRequest](../../src/main/java/org/hlrcs/security/JwtAuthenticationFilter.java#L60) | `request` |
| H07438 | [tokenProvider.readClaims](../../src/main/java/org/hlrcs/security/JwtAuthenticationFilter.java#L63) | `jwt` |
| H07438 | [customUserDetailsService.loadUserByUsername](../../src/main/java/org/hlrcs/security/JwtAuthenticationFilter.java#L64) | `claims.getSubject()` |
| H07438 | [tokenProvider.isCurrentSession](../../src/main/java/org/hlrcs/security/JwtAuthenticationFilter.java#L65) | `claims, userDetails.getUser()` |
| H07438 | [requiresPasswordChange](../../src/main/java/org/hlrcs/security/JwtAuthenticationFilter.java#L79) | `request` |
| H07442 | [generateTokenFromUser](../../src/main/java/org/hlrcs/security/JwtTokenProvider.java#L50) | `userDetails.getUser()` |
| H07443 | [getSigningKey](../../src/main/java/org/hlrcs/security/JwtTokenProvider.java#L70) | — |
| H07444 | [readClaims](../../src/main/java/org/hlrcs/security/JwtTokenProvider.java#L81) | `token` |
| H07445 | [readClaims](../../src/main/java/org/hlrcs/security/JwtTokenProvider.java#L91) | `token` |
| H07445 | [isCurrentSession](../../src/main/java/org/hlrcs/security/JwtTokenProvider.java#L92) | `claims, user` |
| H07447 | [getSigningKey](../../src/main/java/org/hlrcs/security/JwtTokenProvider.java#L114) | — |
| H07528 | [getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L77) | — |
| H08251 | [contact](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L60) | `identifier` |
| H08251 | [account](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L61) | `contact, expectedUserId` |
| H08251 | [challenges.findLocked](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L63) | `key(contact)` |
| H08251 | [key](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L63) | `contact` |
| H08251 | [key](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L63) | `contact` |
| H08251 | [challenges.saveAndFlush](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L78) | `challenge` |
| H08251 | [phoneSender.send](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L85) | `… + contact.internationalPhone()` |
| H08251 | [emailSender.sendPasswordResetEmail](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L90) | `contact.identifier(), code` |
| H08252 | [contact](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L110) | `identifier` |
| H08252 | [account](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L111) | `contact, expectedUserId` |
| H08252 | [challenges.findLocked](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L112) | `key(contact)` |
| H08252 | [key](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L112) | `contact` |
| H08252 | [bound](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L113) | `challenge, user` |
| H08252 | [invalidCode](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L113) | — |
| H08252 | [phoneSender.check](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L115) | `challenge.getProviderReference(), code` |
| H08252 | [invalidCode](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L118) | — |
| H08253 | [contact](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L138) | `identifier` |
| H08253 | [account](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L139) | `contact, expectedUserId` |
| H08253 | [challenges.findLocked](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L140) | `key(contact)` |
| H08253 | [key](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L140) | `contact` |
| H08253 | [bound](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L141) | `challenge, user` |
| H08253 | [users.save](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L152) | `user` |
| H08254 | [users.findByPhoneNumberIn](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L168) | `contact.phoneVariants()` |
| H08254 | [users.findAllByEmailIgnoreCase](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L169) | `contact.identifier()` |
| H08254 | [users.findForRegistrationUpdate](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L171) | `candidate.getUserId()` |
| H08259 | [challenges.deleteExpiredBefore](../../src/main/java/org/hlrcs/service/PasswordResetService.java#L232) | `Instant.now().minus(Duration.ofDays(1))` |
| H08262 | [validate](../../src/main/java/org/hlrcs/service/PasswordRules.java#L39) | `value` |
| H08299 | [sendMessage](../../src/main/java/org/hlrcs/service/PhoneOtpProvider.java#L49) | `e164Phone, content` |
| H09220 | [RegistrationContact.parse](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L109) | `hasPhone ? request.getPhoneNumber() : request.getEmail()` |
| H09220 | [registrationOtp.consume](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L116) | `contact, request.getVerificationToken()` |
| H09220 | [userRepository.saveAndFlush](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L131) | `user` |
| H09220 | [propertyGroupLifecycle.syncForVerifiedUser](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L136) | `savedUser` |
| H09220 | [tokenProvider.generateTokenFromUser](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L139) | `savedUser` |
| H09221 | [tokenProvider.generateToken](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L184) | `authentication` |
| H09222 | [loginWithVerifiedGoogleUser](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L218) | `googleTokenVerifier.verifyToken(request.idToken())` |
| H09222 | [googleTokenVerifier.verifyToken](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L218) | `request.idToken()` |
| H09223 | [userRepository.findByGoogleSubject](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L234) | `googleUser.subject()` |
| H09223 | [userRepository.existsByEmail](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L238) | `email` |
| H09223 | [userRepository.saveAndFlush](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L258) | `user` |
| H09223 | [propertyGroupLifecycle.syncForVerifiedUser](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L266) | `user` |
| H09223 | [userCapabilityRepository.findByUser_UserIdAndStatus](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L269) | `user.getUserId(), …` |
| H09223 | [tokenProvider.generateTokenFromUser](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L275) | `user` |
| H09225 | [userRepository.findByEmail](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L344) | `email` |
| H09226 | [userRepository.findByEmail](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L368) | `email` |
| H09227 | [getCurrentUser](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L380) | — |
| H09227 | [userCapabilityRepository.findByUser_UserIdAndStatus](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L382) | `user.getUserId(), …` |
| H09228 | [userRepository.findForRegistrationUpdate](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L417) | `getCurrentUser().getUserId()` |
| H09228 | [getCurrentUser](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L417) | — |
| H09228 | [phoneVerification.consume](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L426) | `user, newPhone` |
| H09228 | [userRepository.existsByPhoneNumberInAndUserIdNot](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L430) | `RegistrationContact.parse(newPhone).phoneVariants(), user.getUserId()` |
| H09228 | [RegistrationContact.parse](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L431) | `newPhone` |
| H09228 | [validateAvatar](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L440) | `request.getAvatar()` |
| H09228 | [userRepository.save](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L443) | `user` |
| H09228 | [userCapabilityRepository.findByUser_UserIdAndStatus](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L445) | `updatedUser.getUserId(), …` |
| H09230 | [userRepository.findForRegistrationUpdate](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L511) | `principal.getUser().getUserId()` |
| H09230 | [userRepository.save](../../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java#L534) | `user` |
| H09234 | [sms.send](../../src/main/java/org/hlrcs/service/impl/EsmsPhoneOtpProvider.java#L62) | `phone, template.replace(…, code)` |
| H09235 | [sms.send](../../src/main/java/org/hlrcs/service/impl/EsmsPhoneOtpProvider.java#L72) | `phone, content` |
| H09236 | [sms.sendInvitation](../../src/main/java/org/hlrcs/service/impl/EsmsPhoneOtpProvider.java#L83) | `phone, content, inviteBrandname` |
| H09239 | [post](../../src/main/java/org/hlrcs/service/impl/TwilioPhoneOtpProvider.java#L51) | `URI.create(… + service + … + resource), body, checking` |
| H09240 | [http.send](../../src/main/java/org/hlrcs/service/impl/TwilioPhoneOtpProvider.java#L67) | `request, HttpResponse.BodyHandlers.ofString()` |
| H09241 | [post](../../src/main/java/org/hlrcs/service/impl/TwilioPhoneOtpProvider.java#L85) | `…, … + URLEncoder.encode(phone, StandardCharsets.UTF_8) + …, false` |
| H09242 | [post](../../src/main/java/org/hlrcs/service/impl/TwilioPhoneOtpProvider.java#L97) | `…, …, true` |
| H09243 | [post](../../src/main/java/org/hlrcs/service/impl/TwilioPhoneOtpProvider.java#L113) | `uri, …, false` |
| H09599 | [googleLogin](../../src/test/java/org/hlrcs/GoogleAuthTests.java#L80) | `token(email, …, true, 300)` |
| H09599 | [token](../../src/test/java/org/hlrcs/GoogleAuthTests.java#L80) | `email, …, true, 300` |
| H09599 | [users.findByGoogleSubject](../../src/test/java/org/hlrcs/GoogleAuthTests.java#L87) | `subject` |
| H09599 | [users.save](../../src/test/java/org/hlrcs/GoogleAuthTests.java#L97) | `account` |
| H09599 | [googleLogin](../../src/test/java/org/hlrcs/GoogleAuthTests.java#L98) | `token(… + email, …, true, 300)` |
| H09599 | [token](../../src/test/java/org/hlrcs/GoogleAuthTests.java#L98) | `… + email, …, true, 300` |
| H09600 | [users.save](../../src/test/java/org/hlrcs/GoogleAuthTests.java#L107) | `…` |
| H09600 | [token](../../src/test/java/org/hlrcs/GoogleAuthTests.java#L110) | `email, …, true, 300` |
| H09600 | [googleLogin](../../src/test/java/org/hlrcs/GoogleAuthTests.java#L111) | `token` |
| H09600 | [users.save](../../src/test/java/org/hlrcs/GoogleAuthTests.java#L115) | `account` |
| H09600 | [googleLogin](../../src/test/java/org/hlrcs/GoogleAuthTests.java#L116) | `token` |
| H09601 | [googleLogin](../../src/test/java/org/hlrcs/GoogleAuthTests.java#L122) | `…` |
| H09601 | [googleLogin](../../src/test/java/org/hlrcs/GoogleAuthTests.java#L123) | `… + email` |
| H09601 | [googleLogin](../../src/test/java/org/hlrcs/GoogleAuthTests.java#L124) | `… + email` |
| H09601 | [googleLogin](../../src/test/java/org/hlrcs/GoogleAuthTests.java#L125) | `token(email, …, true, 300)` |
| H09601 | [token](../../src/test/java/org/hlrcs/GoogleAuthTests.java#L125) | `email, …, true, 300` |
| H09601 | [googleLogin](../../src/test/java/org/hlrcs/GoogleAuthTests.java#L126) | `token(email, …, false, 300)` |
| H09601 | [token](../../src/test/java/org/hlrcs/GoogleAuthTests.java#L126) | `email, …, false, 300` |
| H09601 | [googleLogin](../../src/test/java/org/hlrcs/GoogleAuthTests.java#L127) | `token(email, …, true, -300)` |
| H09601 | [token](../../src/test/java/org/hlrcs/GoogleAuthTests.java#L127) | `email, …, true, -300` |
| H09601 | [token](../../src/test/java/org/hlrcs/GoogleAuthTests.java#L129) | `email, …, true, 300` |
| H09601 | [googleLogin](../../src/test/java/org/hlrcs/GoogleAuthTests.java#L133) | `forged` |
| H09601 | [users.existsByEmail](../../src/test/java/org/hlrcs/GoogleAuthTests.java#L134) | `email` |
| H09602 | [token](../../src/test/java/org/hlrcs/GoogleAuthTests.java#L153) | `email, …, true, 300` |
| H09602 | [token](../../src/test/java/org/hlrcs/GoogleAuthTests.java#L156) | `email, …, true, 300, id` |
| H09602 | [users.existsByEmail](../../src/test/java/org/hlrcs/GoogleAuthTests.java#L162) | `email` |
| H09604 | [token](../../src/test/java/org/hlrcs/GoogleAuthTests.java#L191) | `email, audience, verified, expiresInSeconds, null` |
| H09819 | [challenges.deleteAll](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L66) | — |
| H09819 | [users.save](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L69) | `…` |
| H09819 | [users.findByPhoneNumberIn](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L73) | `List.of(…, …)` |
| H09819 | [users.save](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L74) | `previous` |
| H09819 | [code](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L76) | `message.getText()` |
| H09819 | [code](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L81) | `payload.path(…).asString()` |
| H09823 | [postOk](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L114) | `…, Map.of(…, email, …, …)` |
| H09824 | [postOk](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L121) | `BASE + …, Map.of(…, destination, …, code)` |
| H09826 | [postOk](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L134) | `BASE + …, Map.of(…, identifier, …, token, …, password)` |
| H09827 | [challenge](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L140) | — |
| H09827 | [challenges.save](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L140) | `c` |
| H09828 | [login](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L144) | — |
| H09828 | [postOk](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L145) | `BASE + …, Map.of(…, email.toUpperCase(Locale.ROOT))` |
| H09828 | [challenge](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L146) | — |
| H09828 | [proof](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L147) | `email, emailCode.get()` |
| H09828 | [confirm](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L149) | `email, token, …` |
| H09828 | [postOk](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L153) | `…, Map.of(…, email, …, …)` |
| H09829 | [postOk](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L158) | `BASE + …, Map.of(…, …)` |
| H09829 | [confirm](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L160) | `…, proof(…, smsCode.get()), …` |
| H09829 | [proof](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L160) | `…, smsCode.get()` |
| H09830 | [postOk](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L165) | `BASE + …, Map.of(…, email)` |
| H09830 | [challenge](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L169) | — |
| H09831 | [postOk](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L174) | `BASE + …, Map.of(…, email)` |
| H09831 | [challenge](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L175) | — |
| H09831 | [challenges.save](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L175) | `c` |
| H09831 | [waitResend](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L177) | — |
| H09831 | [postOk](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L177) | `BASE + …, Map.of(…, email)` |
| H09831 | [proof](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L177) | `email, emailCode.get()` |
| H09831 | [challenge](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L178) | — |
| H09831 | [challenges.save](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L178) | `c` |
| H09832 | [postOk](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L184) | `BASE + …, Map.of(…, email)` |
| H09832 | [proof](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L184) | `email, emailCode.get()` |
| H09832 | [waitResend](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L186) | — |
| H09832 | [postOk](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L186) | `BASE + …, Map.of(…, email)` |
| H09832 | [challenge](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L188) | — |
| H09832 | [challenges.save](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L188) | `c` |
| H09833 | [postOk](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L193) | `BASE + …, Map.of(…, …)` |
| H09833 | [users.save](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L195) | `user` |
| H09833 | [postOk](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L196) | `BASE + …, Map.of(…, …)` |
| H09833 | [users.save](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L197) | `user` |
| H09833 | [postOk](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L198) | `BASE + …, Map.of(…, email)` |
| H09834 | [login](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L204) | — |
| H09836 | [postOk](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L216) | `BASE + …, Map.of(…, email)` |
| H09836 | [proof](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L216) | `email, emailCode.get()` |
| H09836 | [confirm](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L220) | `email, token, …` |
| H09837 | [login](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L224) | — |
| H09837 | [postOk](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L224) | `BASE + …, Map.of(…, email)` |
| H09837 | [proof](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L224) | `email, emailCode.get()` |
| H09838 | [postOk](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L231) | `BASE + …, Map.of(…, email)` |
| H09838 | [proof](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L231) | `email, emailCode.get()` |
| H09839 | [users.save](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L250) | `user` |
| H09839 | [login](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L251) | — |
| H09842 | [users.save](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L278) | `user` |
| H09842 | [postOk](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L279) | `BASE + …, Map.of(…, …)` |
| H09842 | [confirm](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L281) | `…, proof(…, smsCode.get()), …` |
| H09842 | [proof](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L281) | `…, smsCode.get()` |
| H09843 | [registrationChallenges.saveAndFlush](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L292) | `registration` |
| H09843 | [users.findByPhoneNumber](../../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L296) | `phone` |
| H09864 | [account](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L59) | `UserRole.STAFF` |
| H09864 | [account](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L59) | `UserRole.STAFF` |
| H09864 | [account](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L59) | `UserRole.ROOM_HOST` |
| H09864 | [account](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L59) | `UserRole.ROOM_HOST` |
| H09864 | [account](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L59) | `UserRole.ADMIN` |
| H09864 | [account](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L59) | `UserRole.USER` |
| H09864 | [registration](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L60) | `owner, …` |
| H09864 | [registration](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L60) | `other, …` |
| H09864 | [registration](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L60) | `owner, …` |
| H09864 | [file](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L61) | `first, …, …` |
| H09864 | [file](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L61) | `first, …, …` |
| H09864 | [file](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L61) | `first, …, …` |
| H09864 | [file](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L61) | `second, …, …` |
| H09864 | [assignments.apply](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L62) | `new Command(first.getRegistrationId(), 0, null, a.getUserId()), …` |
| H09864 | [assignments.apply](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L63) | `new Command(second.getRegistrationId(), 0, null, b.getUserId()), …` |
| H09864 | [logs.saveAndFlush](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L64) | `…` |
| H09864 | [logs.saveAndFlush](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L65) | `…` |
| H09864 | [submissions.saveAndFlush](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L66) | `…` |
| H09865 | [users.saveAndFlush](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L75) | `…` |
| H09867 | [registrations.saveAndFlush](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L95) | `…` |
| H09867 | [fields](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L95) | `name` |
| H09868 | [documents.saveAndFlush](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L103) | `…` |
| H09871 | [uri](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L125) | `path` |
| H09871 | [tokens.generateTokenFromUser](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L125) | `user` |
| H09871 | [client.send](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L127) | `builder.build(), HttpResponse.BodyHandlers.ofString()` |
| H09872 | [request](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L135) | `user, …, path, null` |
| H09873 | [request](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L142) | `user, …, path(row) + …, Map.of(…, decision, …, …, …, version)` |
| H09873 | [path](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L142) | `row` |
| H09875 | [assignments.apply](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L155) | `new Command(row.getRegistrationId(), version, oldStaff, newStaff), …` |
| H09877 | [client.send](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L180) | `…, HttpResponse.BodyHandlers.ofString()` |
| H09877 | [uri](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L180) | `…` |
| H09877 | [tokens.generateTokenFromUser](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L180) | `owner` |
| H09878 | [fields](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L185) | `…` |
| H09878 | [submitHost](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L186) | `data` |
| H09878 | [get](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L189) | `a, … + id` |
| H09878 | [properties.existsByRegistration_RegistrationId](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L189) | `id` |
| H09878 | [request](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L190) | `owner, …, path(first) + …, Map.of(…, …, …, 1)` |
| H09878 | [path](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L190) | `first` |
| H09878 | [request](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L191) | `a, …, path(first) + …, Map.of(…, a.getUserId())` |
| H09878 | [path](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L191) | `first` |
| H09879 | [ids](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L196) | `get(a, … + b.getUserId())` |
| H09879 | [get](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L196) | `a, … + b.getUserId()` |
| H09879 | [ids](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L197) | `get(b, …)` |
| H09879 | [get](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L197) | `b, …` |
| H09879 | [get](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L198) | `a, …` |
| H09879 | [data.path](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L199) | `…` |
| H09879 | [data.path](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L201) | `…` |
| H09879 | [item.path](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L201) | `…` |
| H09879 | [item.path](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L201) | `…` |
| H09879 | [ids](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L203) | `get(admin, …)` |
| H09879 | [get](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L203) | `admin, …` |
| H09879 | [get](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L204) | `a, path(second)` |
| H09879 | [path](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L204) | `second` |
| H09879 | [get](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L204) | `a, path(unassigned)` |
| H09879 | [path](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L204) | `unassigned` |
| H09879 | [get](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L205) | `a, path(first)` |
| H09879 | [path](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L205) | `first` |
| H09879 | [get](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L205) | `a, path(first)` |
| H09879 | [path](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L205) | `first` |
| H09880 | [get](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L210) | `null, path(first) + suffix` |
| H09880 | [path](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L210) | `first` |
| H09880 | [get](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L211) | `user, path(first) + suffix` |
| H09880 | [path](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L211) | `first` |
| H09880 | [get](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L212) | `b, path(first) + suffix` |
| H09880 | [path](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L212) | `first` |
| H09880 | [get](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L213) | `admin, path(first) + suffix` |
| H09880 | [path](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L213) | `first` |
| H09880 | [get](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L215) | `a, path(first) + … + privateB.getDocumentId()` |
| H09880 | [path](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L215) | `first` |
| H09880 | [get](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L216) | `a, path(second) + … + privateA.getDocumentId()` |
| H09880 | [path](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L216) | `second` |
| H09880 | [get](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L217) | `a, path(first) + …` |
| H09880 | [path](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L217) | `first` |
| H09880 | [get](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L218) | `null, … + privateA.getDocumentId()` |
| H09880 | [get](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L219) | `null, … + photoA.getDocumentId()` |
| H09880 | [get](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L220) | `other, … + photoA.getDocumentId()` |
| H09880 | [get](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L221) | `owner, … + photoA.getDocumentId()` |
| H09880 | [get](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L222) | `a, … + photoA.getDocumentId()` |
| H09880 | [review](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L224) | `b, first, decision, 1` |
| H09881 | [transition](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L229) | `first, 1, a.getUserId(), b.getUserId()` |
| H09881 | [ids](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L230) | `get(a, …)` |
| H09881 | [get](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L230) | `a, …` |
| H09881 | [get](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L231) | `a, path(first)` |
| H09881 | [path](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L231) | `first` |
| H09881 | [get](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L231) | `a, path(first) + … + privateA.getDocumentId()` |
| H09881 | [path](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L231) | `first` |
| H09881 | [get](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L232) | `b, path(first)` |
| H09881 | [path](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L232) | `first` |
| H09881 | [review](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L233) | `a, first, …, 1` |
| H09881 | [transition](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L234) | `first, 2, b.getUserId(), null` |
| H09881 | [get](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L235) | `b, path(first)` |
| H09881 | [path](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L235) | `first` |
| H09881 | [get](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L235) | `admin, path(first)` |
| H09881 | [path](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L235) | `first` |
| H09881 | [transition](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L236) | `first, 3, null, a.getUserId()` |
| H09881 | [users.saveAndFlush](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L236) | `a` |
| H09881 | [get](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L237) | `a, path(first)` |
| H09881 | [path](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L237) | `first` |
| H09881 | [review](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L237) | `a, first, …, 4` |
| H09881 | [users.saveAndFlush](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L238) | `a` |
| H09881 | [get](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L238) | `a, path(first)` |
| H09881 | [path](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L238) | `first` |
| H09882 | [transition](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L242) | `first, 1, a.getUserId(), b.getUserId()` |
| H09882 | [transition](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L242) | `first, 2, b.getUserId(), a.getUserId()` |
| H09882 | [review](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L243) | `a, first, …, 1` |
| H09882 | [request](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L245) | `a, …, path(first) + …, Map.of(…, …, …, …)` |
| H09882 | [path](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L245) | `first` |
| H09882 | [review](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L246) | `a, first, …, 3` |
| H09882 | [review](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L246) | `a, first, …, 3` |
| H09883 | [transition](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L250) | `first, 0, null, a.getUserId()` |
| H09883 | [transition](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L251) | `first, 0, null, b.getUserId()` |
| H09883 | [transition](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L252) | `unassigned, 0, null, owner.getUserId()` |
| H09883 | [transition](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L253) | `unassigned, 0, null, admin.getUserId()` |
| H09883 | [registration](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L254) | `a, …` |
| H09883 | [transition](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L254) | `self, 0, null, a.getUserId()` |
| H09883 | [registrations.saveAndFlush](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L256) | `self` |
| H09883 | [get](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L256) | `a, path(self)` |
| H09883 | [path](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L256) | `self` |
| H09883 | [review](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L256) | `a, self, …, 1` |
| H09883 | [registration](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L257) | `owner, …` |
| H09883 | [properties.saveAndFlush](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L257) | `Property.builder().owner(a).registration(managed).name(…).status(…).build()` |
| H09883 | [transition](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L258) | `managed, 0, null, a.getUserId()` |
| H09883 | [registrations.saveAndFlush](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L258) | `managed` |
| H09883 | [get](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L258) | `a, path(managed)` |
| H09883 | [path](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L258) | `managed` |
| H09883 | [account](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L259) | `UserRole.STAFF` |
| H09883 | [users.saveAndFlush](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L259) | `inactive` |
| H09883 | [transition](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L259) | `unassigned, 0, null, inactive.getUserId()` |
| H09883 | [properties.existsByRegistration_RegistrationId](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L260) | `first.getRegistrationId()` |
| H09883 | [events.findByRegistration_RegistrationIdOrderByAssignmentVersionAsc](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L261) | `first.getRegistrationId()` |
| H09884 | [transition](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L270) | `first, 1, a.getUserId(), b.getUserId()` |
| H09884 | [get](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L271) | `a, path(first)` |
| H09884 | [path](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L271) | `first` |
| H09884 | [get](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L271) | `b, path(first)` |
| H09884 | [path](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L271) | `first` |
| H09884 | [staffService.review](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L274) | `first.getRegistrationId(), …, …, null, 1L` |
| H09884 | [properties.existsByRegistration_RegistrationId](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L276) | `first.getRegistrationId()` |
| H09885 | [transition](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L288) | `first, 1, a.getUserId(), b.getUserId()` |
| H09885 | [code](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L290) | `()->review(a, first, …, 1)` |
| H09885 | [review](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L290) | `a, first, …, 1` |
| H09885 | [properties.existsByRegistration_RegistrationId](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L292) | `first.getRegistrationId()` |
| H09886 | [logs.findByTargetTypeAndTargetIdOrderByCreatedAtDesc](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L298) | `…, first.getRegistrationId()` |
| H09886 | [code](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L299) | `()->review(a, first, …, 1)` |
| H09886 | [review](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L299) | `a, first, …, 1` |
| H09886 | [code](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L299) | `()->review(a, first, …, 1)` |
| H09886 | [review](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L299) | `a, first, …, 1` |
| H09886 | [logs.findByTargetTypeAndTargetIdOrderByCreatedAtDesc](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L301) | `…, first.getRegistrationId()` |
| H09887 | [request](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L306) | `a, …, path(first) + …, Map.of(…, …, …, …, …, List.of(…), …, 1)` |
| H09887 | [path](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L306) | `first` |
| H09887 | [transition](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L307) | `first, 1, a.getUserId(), null` |
| H09887 | [get](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L309) | `owner, endpoint + …` |
| H09887 | [fields](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L310) | `first.getName()` |
| H09887 | [snapshot.path](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L311) | `…` |
| H09887 | [client.send](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L313) | `…, HttpResponse.BodyHandlers.ofString()` |
| H09887 | [uri](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L313) | `endpoint + …` |
| H09887 | [tokens.generateTokenFromUser](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L313) | `owner` |
| H09887 | [get](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L315) | `a, path(first)` |
| H09887 | [path](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L315) | `first` |
| H09887 | [get](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L315) | `b, path(first)` |
| H09887 | [path](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L315) | `first` |
| H09887 | [transition](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L316) | `first, 2, null, b.getUserId()` |
| H09887 | [get](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L316) | `b, path(first)` |
| H09887 | [path](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L316) | `first` |
| H09888 | [review](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L321) | `a, first, …, 1` |
| H09888 | [get](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L322) | `null, … + photoA.getDocumentId()` |
| H09888 | [properties.findByRegistration_RegistrationId](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L323) | `first.getRegistrationId()` |
| H09888 | [roomTypes.saveAndFlush](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L324) | `…` |
| H09888 | [rooms.saveAndFlush](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L326) | `…` |
| H09888 | [get](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L328) | `null, … + photoA.getDocumentId()` |
| H09888 | [get](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L329) | `null, … + privateA.getDocumentId()` |
| H09888 | [get](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L330) | `a, …` |
| H09888 | [transition](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L331) | `first, 1, a.getUserId(), null` |
| H09888 | [get](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L332) | `a, path(first) + … + photoA.getDocumentId()` |
| H09888 | [path](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L332) | `first` |
| H09888 | [get](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L333) | `null, … + photoA.getDocumentId()` |
| H09888 | [get](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L334) | `owner, … + photoA.getDocumentId()` |
| H09888 | [get](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L335) | `a, …` |
| H09889 | [registration](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L346) | `applicant, … + stage + … + UUID.randomUUID()` |
| H09889 | [file](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L347) | `row, …, …` |
| H09889 | [file](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L347) | `row, …, …` |
| H09889 | [file](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L347) | `row, …, …` |
| H09889 | [submissions.saveAndFlush](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L350) | `…` |
| H09889 | [registration](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L352) | `applicant, … + UUID.randomUUID()` |
| H09889 | [registrations.saveAndFlush](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L352) | `base` |
| H09889 | [properties.saveAndFlush](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L353) | `…` |
| H09889 | [registrations.saveAndFlush](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L356) | `row` |
| H09890 | [registrations.saveAndFlush](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L366) | `row` |
| H09892 | [businessSnapshot](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L396) | — |
| H09892 | [review](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L396) | `actor, row, decision, version` |
| H09892 | [businessSnapshot](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L398) | — |
| H09893 | [staged](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L404) | `stage, owner` |
| H09893 | [transition](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L404) | `row, 0, null, a.getUserId()` |
| H09893 | [review](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L405) | `a, row, decision, 1` |
| H09893 | [logs.findByTargetTypeAndTargetIdOrderByCreatedAtDesc](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L408) | `…, row.getRegistrationId()` |
| H09893 | [blockedUnchanged](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L409) | `a, row, …, 1, 409` |
| H09894 | [staged](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L416) | `stage, admin` |
| H09894 | [blockedUnchanged](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L418) | `admin, self, decision, 0, 404` |
| H09894 | [staged](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L419) | `stage, owner` |
| H09894 | [transition](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L419) | `normal, 0, null, a.getUserId()` |
| H09894 | [get](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L420) | `admin, path(normal)` |
| H09894 | [path](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L420) | `normal` |
| H09894 | [blockedUnchanged](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L422) | `admin, normal, decision, 0, 409` |
| H09894 | [review](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L423) | `admin, normal, decision, 1` |
| H09894 | [get](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L426) | `admin, path(self)` |
| H09894 | [path](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L426) | `self` |
| H09895 | [staged](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L432) | `…, owner` |
| H09895 | [properties.saveAndFlush](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L432) | `property` |
| H09895 | [legacyAssignment](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L432) | `revision, a` |
| H09895 | [staged](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L433) | `…, owner` |
| H09895 | [properties.saveAndFlush](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L433) | `Property.builder().owner(a).registration(linked).name(…).status(…).build()` |
| H09895 | [legacyAssignment](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L433) | `linked, a` |
| H09895 | [blockedUnchanged](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L434) | `a, row, decision, 1, 404` |
| H09896 | [blockedUnchanged](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L440) | `null, first, decision, 1, 401` |
| H09896 | [blockedUnchanged](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L441) | `user, first, decision, 1, 403` |
| H09896 | [blockedUnchanged](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L442) | `b, first, decision, 1, 404` |
| H09896 | [blockedUnchanged](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L442) | `a, unassigned, decision, 0, 404` |
| H09896 | [blockedUnchanged](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L443) | `a, first, decision, 0, 409` |
| H09896 | [businessSnapshot](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L444) | — |
| H09896 | [request](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L446) | `b, …, path(first) + …, forged` |
| H09896 | [path](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L446) | `first` |
| H09896 | [businessSnapshot](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L446) | — |
| H09896 | [users.saveAndFlush](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L448) | `a` |
| H09896 | [blockedUnchanged](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L449) | `a, first, decision, 1, 401` |
| H09897 | [staged](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L454) | `…, owner` |
| H09897 | [legacyAssignment](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L454) | `missing, a` |
| H09897 | [staged](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L455) | `…, owner` |
| H09897 | [properties.saveAndFlush](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L455) | `p` |
| H09897 | [legacyAssignment](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L455) | `mismatched, a` |
| H09897 | [staged](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L456) | `…, owner` |
| H09897 | [legacyAssignment](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L456) | `noBase, a` |
| H09897 | [get](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L458) | `a, path(row)` |
| H09897 | [path](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L458) | `row` |
| H09897 | [blockedUnchanged](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L459) | `a, row, decision, 1, 409` |
| H09898 | [path](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L467) | `first` |
| H09898 | [staged](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L475) | `…, owner` |
| H09898 | [staffService.review](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L477) | `row.getRegistrationId(), …, …, null, 0L` |
| H09898 | [staffService.review](../../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L480) | `row.getRegistrationId(), …, …, null, 0L` |
| H10488 | [provider.send](../../src/test/java/org/hlrcs/service/impl/EsmsPhoneOtpProviderTests.java#L45) | `…` |
| H10488 | [provider.send](../../src/test/java/org/hlrcs/service/impl/EsmsPhoneOtpProviderTests.java#L52) | `…` |
| H10488 | [provider.check](../../src/test/java/org/hlrcs/service/impl/EsmsPhoneOtpProviderTests.java#L53) | `…, …` |
| H10489 | [provider.send](../../src/test/java/org/hlrcs/service/impl/EsmsPhoneOtpProviderTests.java#L59) | `…` |
| H10489 | [provider.send](../../src/test/java/org/hlrcs/service/impl/EsmsPhoneOtpProviderTests.java#L62) | `…` |
| H10489 | [provider.send](../../src/test/java/org/hlrcs/service/impl/EsmsPhoneOtpProviderTests.java#L63) | `…` |
| H10489 | [provider.send](../../src/test/java/org/hlrcs/service/impl/EsmsPhoneOtpProviderTests.java#L64) | `…` |
| H10489 | [provider.send](../../src/test/java/org/hlrcs/service/impl/EsmsPhoneOtpProviderTests.java#L65) | `…` |
| H10490 | [missing.send](../../src/test/java/org/hlrcs/service/impl/EsmsPhoneOtpProviderTests.java#L71) | `…` |
| H10491 | [provider.sendInvitation](../../src/test/java/org/hlrcs/service/impl/EsmsPhoneOtpProviderTests.java#L77) | `…, …` |
| H10491 | [approved.sendInvitation](../../src/test/java/org/hlrcs/service/impl/EsmsPhoneOtpProviderTests.java#L82) | `…, …` |
| H10491 | [approved.send](../../src/test/java/org/hlrcs/service/impl/EsmsPhoneOtpProviderTests.java#L84) | `…` |
| H10492 | [bean.send](../../src/test/java/org/hlrcs/service/impl/EsmsPhoneOtpProviderTests.java#L105) | `…` |
