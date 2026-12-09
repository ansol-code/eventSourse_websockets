import ChatAPI from "./api/ChatAPI";

export default class Chat {
  constructor(container) {
    this.container = container;
    this.api = new ChatAPI();
    this.websocket = null;
    this.currentUser = null;
  }

  init() {
    this.bindToDOM();
    this.registerEvents();
  }

  bindToDOM() {
    this.modal = this.container.querySelector("#modal");
    this.chatContainer = this.container.querySelector("#chat-container");
    this.loginForm = this.container.querySelector("#login-form");
    this.nicknameInput = this.container.querySelector("#nickname-input");
    this.errorMsg = this.container.querySelector("#error-msg");
    
    this.messagesContainer = this.container.querySelector("#messages");
    this.userListContainer = this.container.querySelector("#user-list");
    this.messageForm = this.container.querySelector("#message-form");
    this.messageInput = this.container.querySelector("#message-input");
  }

  registerEvents() {
    this.loginForm.addEventListener("submit", (e) => this.onEnterChatHandler(e));
    this.messageForm.addEventListener("submit", (e) => this.sendMessage(e));
  }

  async onEnterChatHandler(e) {
    e.preventDefault();
    const name = this.nicknameInput.value.trim();
    if (!name) return;

    try {
      const response = await this.api.create({ name });
      this.currentUser = response.user;
      this.modal.classList.remove("active");
      this.chatContainer.classList.remove("hidden");
      this.connectWebSocket();

    } catch (error) {
      this.errorMsg.textContent = error.message;
      this.errorMsg.classList.remove("hidden");
    }
  }

  connectWebSocket() {
    this.websocket = new WebSocket("ws://localhost:3000");

    this.websocket.onopen = () => {
      console.log("WebSocket подключен");
    };

    this.websocket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (Array.isArray(data)) {
        this.renderUserList(data);
      } else if (data.type === "send") {
        this.renderMessage(data);
      }
    };

    this.websocket.onclose = () => {
      console.log("WebSocket отключен");
    };

    window.addEventListener("beforeunload", () => {
      if (this.websocket.readyState === WebSocket.OPEN) {
        this.websocket.send(JSON.stringify({
          type: "exit",
          user: this.currentUser
        }));
      }
    });
  }

  sendMessage(e) {
    e.preventDefault();
    const text = this.messageInput.value.trim();
    if (!text) return;

    const message = {
      type: "send",
      message: text,
      user: this.currentUser
    };

    this.websocket.send(JSON.stringify(message));
    this.messageInput.value = "";
  }

  renderUserList(users) {
    this.userListContainer.innerHTML = "";
    users.forEach(user => {
      const userEl = document.createElement("div");
      userEl.className = "chat__user";
     
      const avatar = document.createElement("div");
      avatar.className = "chat__user-avatar";
     
      const nameEl = document.createElement("span");
      nameEl.textContent = user.id === this.currentUser.id ? "You" : user.name;

      userEl.appendChild(avatar);
      userEl.appendChild(nameEl);
      this.userListContainer.appendChild(userEl);
    });
  }

  renderMessage(data) {
    const messageEl = document.createElement("div");
    const isMine = data.user.id === this.currentUser.id;
    
    messageEl.className = `message__container ${isMine ? "message__container-yourself" : "message__container-interlocutor"}`;
    
    const now = new Date();
    const dateStr = now.toLocaleDateString("ru-RU"); 
    const timeStr = now.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" }); 
    const time = `${timeStr} ${dateStr}`;
    
    messageEl.innerHTML = `
      <div class="message__header">${isMine ? "You" : data.user.name}, ${time}</div>
      <div class="message__text">${data.message}</div>
    `;
    
    this.messagesContainer.appendChild(messageEl);
    this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
  }
}