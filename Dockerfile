FROM nginx:1.31.11-alpine@sha256:25a0ee122bb000ec1286aa01f6dd34c8e01fb1a2c730e723398c513093cdc2c8
ARG CAPROVER_GIT_COMMIT_SHA=NOT_SET

RUN rm -rf /usr/share/nginx/html/*


RUN echo "${CAPROVER_GIT_COMMIT_SHA}" > /usr/share/nginx/html/version.txt

COPY ./nginx/nginx.conf /etc/nginx/conf.d/default.conf
COPY ./html /usr/share/nginx/html

COPY ./create-hash.sh /
RUN chmod +x /create-hash.sh
RUN /create-hash.sh
RUN rm /create-hash.sh