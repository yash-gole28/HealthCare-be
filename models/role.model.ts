import mongoose from "mongoose";

const roleSchema =
  new mongoose.Schema(
    {
      role_name: {
        type: String,

        required: true,

        unique: true,

        index: true,
      },

      modules: [
        {
          module_name: {
            type: String,
            required: true,
          },

          permissions: {
            view: {
              type: Boolean,
              default: false,
            },

            add: {
              type: Boolean,
              default: false,
            },

            edit: {
              type: Boolean,
              default: false,
            },

            delete: {
              type: Boolean,
              default: false,
            },
          },
        },
      ],
    },

    {
      timestamps: true,
    }
  );

const Role = mongoose.model(
  "Role",
  roleSchema
);

export default Role;