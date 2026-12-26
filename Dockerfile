# Browser demo: only hands out files; everything runs in the visitor's browser.
FROM nginxinc/nginx-unprivileged:1.27-alpine
COPY demo /usr/share/nginx/html
EXPOSE 8080
