FROM nginx:1.27-alpine
COPY index.html /usr/share/nginx/html/
COPY css    /usr/share/nginx/html/css
COPY assets /usr/share/nginx/html/assets
