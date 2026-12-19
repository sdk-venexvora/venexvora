FROM alpine:3.19

ENV ROOT_PASSWORD=${ROOT_PASSWORD}
ENV TZ=Asia/Jakarta

RUN apk add --no-cache \
    openssh-server \
    sudo \
    curl \
    wget \
    git \
    vim \
    htop \
    tmux \
    && mkdir /run/sshd \
    && echo "root:${ROOT_PASSWORD}" | chpasswd \
    && sed -i 's/#PermitRootLogin prohibit-password/PermitRootLogin yes/' /etc/ssh/sshd_config \
    && sed -i 's/#PasswordAuthentication yes/PasswordAuthentication yes/' /etc/ssh/sshd_config

EXPOSE 22

CMD ["/usr/sbin/sshd", "-D", "-e"]
