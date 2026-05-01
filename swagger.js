/**
 * OpenAPI 3 spec for Swagger UI (readable JSON — no code generation magic).
 * Juniors: edit this object when you add new endpoints.
 */
const swaggerUi = require("swagger-ui-express");

const swaggerSpec = {
  openapi: "3.0.3",
  info: {
    title: "Student Marketplace API",
    version: "1.0.0",
    description:
      "Simple REST API for a student marketplace. Use **Authorize** and paste: `Bearer <your_jwt>`.",
  },
  servers: [{ url: "http://localhost:3000", description: "Local" }],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
        description: "Paste token only, or full `Bearer <token>` (both work in many clients).",
      },
    },
    schemas: {
      Success: {
        type: "object",
        properties: {
          success: { type: "boolean", example: true },
          data: {},
        },
      },
      Error: {
        type: "object",
        properties: {
          success: { type: "boolean", example: false },
          message: { type: "string" },
        },
      },
      User: {
        type: "object",
        properties: {
          id: { type: "integer" },
          email: { type: "string" },
          full_name: { type: "string" },
          phone: { type: "string", nullable: true },
        },
      },
    },
  },
  paths: {
    "/api/auth/signup": {
      post: {
        tags: ["Auth"],
        summary: "Register a new user",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email", "password", "full_name"],
                properties: {
                  email: { type: "string", format: "email" },
                  password: { type: "string", format: "password" },
                  full_name: { type: "string" },
                  phone: { type: "string" },
                },
              },
            },
          },
        },
        responses: {
          201: { description: "Created", content: { "application/json": { schema: { $ref: "#/components/schemas/Success" } } } },
          400: { description: "Validation", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
        },
      },
    },
    "/api/auth/login": {
      post: {
        tags: ["Auth"],
        summary: "Login and receive JWT",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email", "password"],
                properties: {
                  email: { type: "string" },
                  password: { type: "string", format: "password" },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "OK", content: { "application/json": { schema: { $ref: "#/components/schemas/Success" } } } },
        },
      },
    },
    "/api/users/profile": {
      get: {
        tags: ["Users"],
        summary: "Current user profile",
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: "OK" },
          401: { description: "Unauthorized" },
        },
      },
    },
    "/api/products": {
      get: {
        tags: ["Products"],
        summary: "List all products (with images)",
        responses: { 200: { description: "OK" } },
      },
      post: {
        tags: ["Products"],
        summary: "Create product (seller)",
        security: [{ bearerAuth: [] }],
        requestBody: {
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["title", "price"],
                properties: {
                  title: { type: "string" },
                  description: { type: "string" },
                  price: { type: "number" },
                  category_id: { type: "integer", nullable: true },
                  images: {
                    type: "array",
                    items: { type: "string" },
                    description: "Optional image URLs stored in images table",
                  },
                },
              },
            },
          },
        },
        responses: { 201: { description: "Created" }, 401: { description: "Unauthorized" } },
      },
    },
    "/api/products/{id}": {
      get: {
        tags: ["Products"],
        summary: "Get one product",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: { 200: { description: "OK" }, 404: { description: "Not found" } },
      },
      put: {
        tags: ["Products"],
        summary: "Update own product",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        requestBody: {
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  title: { type: "string" },
                  description: { type: "string" },
                  price: { type: "number" },
                  category_id: { type: "integer", nullable: true },
                  status: { type: "string", enum: ["active", "sold", "inactive"] },
                  images: { type: "array", items: { type: "string" } },
                },
              },
            },
          },
        },
        responses: { 200: { description: "OK" }, 403: { description: "Not owner" } },
      },
      delete: {
        tags: ["Products"],
        summary: "Delete own product",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: { 200: { description: "OK" }, 403: { description: "Not owner" } },
      },
    },
    "/api/categories": {
      get: {
        tags: ["Categories"],
        summary: "List categories",
        responses: { 200: { description: "OK" } },
      },
      post: {
        tags: ["Categories"],
        summary: "Create category",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { type: "object", required: ["name"], properties: { name: { type: "string" } } },
            },
          },
        },
        responses: { 201: { description: "Created" } },
      },
    },
    "/api/categories/{id}": {
      get: {
        tags: ["Categories"],
        summary: "Get category",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: { 200: { description: "OK" } },
      },
      put: {
        tags: ["Categories"],
        summary: "Update category",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { type: "object", required: ["name"], properties: { name: { type: "string" } } },
            },
          },
        },
        responses: { 200: { description: "OK" } },
      },
      delete: {
        tags: ["Categories"],
        summary: "Delete category",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: { 200: { description: "OK" } },
      },
    },
    "/api/messages": {
      get: {
        tags: ["Messages"],
        summary: "Conversation with another user",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "with",
            in: "query",
            required: true,
            schema: { type: "integer" },
            description: "Other user's id",
          },
        ],
        responses: { 200: { description: "OK" } },
      },
      post: {
        tags: ["Messages"],
        summary: "Send a message",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["receiver_id", "body"],
                properties: {
                  receiver_id: { type: "integer" },
                  product_id: { type: "integer", nullable: true },
                  body: { type: "string" },
                },
              },
            },
          },
        },
        responses: { 201: { description: "Created" } },
      },
    },
    "/api/ratings": {
      post: {
        tags: ["Ratings"],
        summary: "Add a rating for a user",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["rated_user_id", "stars"],
                properties: {
                  rated_user_id: { type: "integer" },
                  product_id: { type: "integer", nullable: true },
                  stars: { type: "integer", minimum: 1, maximum: 5 },
                  comment: { type: "string" },
                },
              },
            },
          },
        },
        responses: { 201: { description: "Created" } },
      },
    },
    "/api/ratings/user/{userId}": {
      get: {
        tags: ["Ratings"],
        summary: "All ratings received by a user",
        parameters: [{ name: "userId", in: "path", required: true, schema: { type: "integer" } }],
        responses: { 200: { description: "OK" } },
      },
    },
    "/api/favorites": {
      get: {
        tags: ["Favorites"],
        summary: "My favorite products",
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: "OK" } },
      },
      post: {
        tags: ["Favorites"],
        summary: "Add favorite",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["product_id"],
                properties: { product_id: { type: "integer" } },
              },
            },
          },
        },
        responses: { 201: { description: "Created" } },
      },
    },
    "/api/favorites/{productId}": {
      delete: {
        tags: ["Favorites"],
        summary: "Remove favorite",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "productId", in: "path", required: true, schema: { type: "integer" } }],
        responses: { 200: { description: "OK" } },
      },
    },
    "/api/orders": {
      post: {
        tags: ["Orders"],
        summary: "Create order (buyer)",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["product_id"],
                properties: {
                  product_id: { type: "integer" },
                  quantity: { type: "integer", default: 1 },
                },
              },
            },
          },
        },
        responses: { 201: { description: "Created" } },
      },
    },
  },
};

function setupSwagger(app) {
  app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
}

module.exports = { setupSwagger, swaggerSpec };
