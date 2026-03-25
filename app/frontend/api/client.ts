/*
 * You will see redundant try and catch blocks, execute functions within functions and
 * and interface implementations. This is because this is taken from my babyface v2
 * repo on my github. The system on babyface v2 uses a custom supplied OAuth2 token
 * system. When access tokens expire they will error which will (in the origin repo)
 * run the correct re-sign endpoint for fresh refresh and access tokens then reattempt
 * the request.
 */

import { DishService } from "./services/DishService";

function toValidationIssues(errors: Record<string, string[]>) {
  return {
    issues: Object.entries(errors).flatMap(([field, messages]) =>
      messages.map((message) => ({ path: [field], message })),
    ),
  };
}

interface APIClientProps {
  base: string;
}

export interface IAPIClient {
  get(endpoint: string): Promise<Response>;
  post(endpoint: string, body: object): Promise<Response>;
  put(endpoint: string, body: object): Promise<Response>;
}

class APIClient implements IAPIClient {
  private readonly _base: string;
  private readonly _headers: Headers;

  private _dish!: DishService;

  constructor(props: APIClientProps) {
    this._base = props.base;
    this._headers = new Headers();
  }

  get dish() {
    if (!this._dish) this._dish = new DishService(this);
    return this._dish;
  }

  async get(endpoint: string) {
    const execute = async () => {
      const res = await fetch(`${this._base}/api/` + endpoint, {
        headers: this._headers,
      });

      if (!res.ok) {
        const errorBody = await res.json().catch(() => ({}));
        throw {
          code: errorBody.code,
          message: errorBody.message ?? "request failed",
          status: res.status,
        };
      }

      return res.json();
    };

    try {
      return await execute();
    } catch (err) {
      alert(err.error || "Could not fetch data");
      throw err;
    }
  }

  async post(endpoint: string, body: object) {
    const execute = async () => {
      const headers = new Headers(this._headers);
      headers.set("Content-Type", "application/json");

      const res = await fetch(`${this._base}/api/` + endpoint, {
        method: "POST",
        headers,
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const errorBody = await res.json().catch(() => ({}));
        if (res.status === 422 && errorBody.errors) {
          throw toValidationIssues(errorBody.errors);
        }
        throw {
          code: errorBody.code,
          message: errorBody.message ?? "request failed",
          status: res.status,
        };
      }

      return res.json();
    };

    try {
      return await execute();
    } catch (err) {
      if (err.issues) throw err;
      alert(err.error || "Could not submit data");
      throw err;
    }
  }

  async put(endpoint: string, body: object) {
    const execute = async () => {
      const headers = new Headers(this._headers);
      headers.set("Content-Type", "application/json");

      const res = await fetch(`${this._base}/api/` + endpoint, {
        method: "PUT",
        headers,
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const errorBody = await res.json().catch(() => ({}));
        if (res.status === 422 && errorBody.errors) {
          throw toValidationIssues(errorBody.errors);
        }
        throw {
          code: errorBody.code,
          message: errorBody.message ?? "request failed",
          status: res.status,
        };
      }

      return res.json();
    };

    try {
      return await execute();
    } catch (err) {
      if (err.issues) throw err;
      alert(err.error || "Could not submit data");
      throw err;
    }
  }
}

const api = new APIClient({
  base: process.env.API_URL ?? "",
});

export default api;
