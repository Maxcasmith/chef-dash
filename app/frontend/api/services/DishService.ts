import { IAPIClient } from "../client";

export class DishService {
  private readonly _client: IAPIClient;

  constructor(client: IAPIClient) {
    this._client = client;
  }

  async list() {
    return await this._client.get("dishes");
  }

  async store(payload: object) {
    return await this._client.post("dishes", payload);
  }

  async update(id: string, payload: object) {
    const endpoint = "dishes/" + id;
    return await this._client.put(endpoint, payload);
  }
}
