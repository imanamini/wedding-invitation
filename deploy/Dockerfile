# Runtime image on Hamravesh Darkube. The site is built in GitHub Actions and the out
# folder is pushed with these files to the darkube branch; Darkube only builds this small image.
# Uses Hamravesh's Docker Hub mirror because Docker Hub is blocked for Iranian servers.
FROM hub.hamdocker.ir/library/nginx:1.27-alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY site/ /usr/share/nginx/html/

EXPOSE 80
