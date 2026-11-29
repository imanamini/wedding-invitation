# ایمیج نهایی روی دارکوب (هم‌روش). سایت در GitHub Actions بیلد می‌شود و پوشه‌ی out
# به همراه همین فایل‌ها در برنچ darkube قرار می‌گیرد؛ دارکوب فقط این ایمیج سبک را می‌سازد.
# از میرور داکرهاب هم‌روش استفاده می‌شود چون داکرهاب برای سرورهای ایران بسته است.
FROM hub.hamdocker.ir/library/nginx:1.27-alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY site/ /usr/share/nginx/html/

EXPOSE 80
