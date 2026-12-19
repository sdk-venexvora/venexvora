FROM debian:12

ENV DEBIAN_FRONTEND=noninteractive
ENV ROOT_PASSWORD=${ROOT_PASSWORD}
ENV TZ=Asia/Jakarta

RUN apt-get update && apt-get install -y \
    openssh-server \
    sudo \
    curl \
    wget \
    git \
    vim \
    htop \
    tmux \
    && mkdir /var/run/sshd \
    && echo "root:${ROOT_PASSWORD}" | chpasswd \
    && sed -i 's/#PermitRootLogin prohibit-password/PermitRootLogin yes/' /etc/ssh/sshd_config \
    && sed -i 's/#PasswordAuthentication yes/PasswordAuthentication yes/' /etc/ssh/sshd_config \
    && rm -rf /var/lib/apt/lists/*

EXPOSE 22

CMD ["/usr/sbin/sshd", "-D", "-e"]
