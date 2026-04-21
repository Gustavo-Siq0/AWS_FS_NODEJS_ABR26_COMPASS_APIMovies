import { describe, it, expect } from '@jest/globals';

describe('Health Endpoint', () => {
  it("GET /health should return 200", async () => {
    const response = await fetch("http://localhost:3000/health");

    expect(response.status).toBe(200);
  });
});