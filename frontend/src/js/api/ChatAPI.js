import Entity from "./Entity";
import createRequest from "./createRequest";

export default class ChatAPI extends Entity {
  constructor() {
    super();
    this.baseUrl = "http://localhost:3000"; 
  }

  async create(data) {
    return await createRequest({
      url: `${this.baseUrl}/new-user`,
      method: "POST",
      body: data, // { name: "Nickname" }
    });
  }
}