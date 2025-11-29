import { Avatar } from "@mui/material";
import { DataGrid, type GridColDef } from "@mui/x-data-grid";
import {
  DateField,
  DeleteButton,
  EditButton,
  List,
  ShowButton,
  useDataGrid,
} from "@refinedev/mui";
import React, { useEffect, useState } from "react";
import io from "socket.io-client";

const ENDPOINT = import.meta.env.VITE_PUBLIC_BASE_URL;
let socket: any;

export const UserPostList = () => {
  const { dataGridProps } = useDataGrid({});
  const [rows, setRows] = useState<any[]>([]);

  // Initialize rows from dataGridProps (API data)
  useEffect(() => {
    if (dataGridProps.rows) {
      setRows(dataGridProps.rows);
    }
  }, [dataGridProps.rows]);

  // Setup WebSocket for real-time updates
  useEffect(() => {
    socket = io(ENDPOINT);

    socket.on("connect", () => {
      console.log("✅ Admin socket connected");
    });

    // New user created
    socket.on("user created", (newUser) => {
      setRows((prev) => [newUser, ...prev]);
    });

    // User updated
    socket.on("user updated", (updatedUser) => {
      setRows((prev) =>
        prev.map((user) => (user._id === updatedUser._id ? updatedUser : user))
      );
    });

    // User deleted
    socket.on("user deleted", (deletedUserId) => {
      setRows((prev) => prev.filter((user) => user._id !== deletedUserId));
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const columns = React.useMemo<GridColDef[]>(
    () => [
      {
        field: "_id",
        headerName: "ID",
        minWidth: 120,
      },
      {
        field: "createdAt",
        headerName: "Created at",
        minWidth: 120,
        renderCell: ({ value }) => <DateField value={value} />,
      },
      {
        field: "profileImage",
        headerName: "Image",
        minWidth: 120,
        sortable: false,
        renderCell: ({ row }) => <Avatar src={row.pic} />,
      },
      {
        field: "name",
        headerName: "Name",
        minWidth: 200,
      },
      {
        field: "email",
        headerName: "Email",
        minWidth: 200,
      },
      {
        field: "actions",
        headerName: "Actions",
        align: "right",
        headerAlign: "right",
        minWidth: 120,
        sortable: false,
        renderCell: ({ row }) => (
          <>
            <EditButton hideText recordItemId={row._id} />
            <ShowButton hideText recordItemId={row._id} />
            <DeleteButton hideText recordItemId={row._id} />
          </>
        ),
      },
    ],
    []
  );

  return (
    <List>
      <DataGrid
        getRowId={(row) => row._id}
        rows={rows} // 🔹 now using real-time updated rows
        columns={columns}
        {...dataGridProps}
      />
    </List>
  );
};
