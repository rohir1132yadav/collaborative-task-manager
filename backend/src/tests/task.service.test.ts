import { TaskService } from "../services/task.service";
import { HttpError } from "../utils/httpError";
import { priorityEnum, statusEnum } from "../dto/task.dto";

const mockIo = () => {
  const chain = { emit: jest.fn() };
  const io = {
    to: jest.fn().mockReturnValue(chain),
  };
  return { io, chain };
};

describe("TaskService", () => {
  const baseTask = {
    id: "task-1",
    title: "Test",
    description: "Desc",
    dueDate: new Date().toISOString(),
    priority: priorityEnum.Enum.MEDIUM,
    status: statusEnum.Enum.TODO,
    creatorId: "creator-1",
    assignedToId: "assignee-1",
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  test("throws when assignee does not exist", async () => {
    const taskRepo = { create: jest.fn() };
    const notificationRepo = { create: jest.fn() };
    const userRepo = { findById: jest.fn().mockResolvedValue(null) };
    const { io } = mockIo();

    const service = new TaskService(
      taskRepo as any,
      notificationRepo as any,
      userRepo as any,
      io as any
    );

    await expect(
      service.create(
        {
          title: "New task",
          description: "body",
          dueDate: new Date().toISOString(),
          priority: priorityEnum.Enum.HIGH,
          status: statusEnum.Enum.TODO,
          assignedToId: "missing",
        },
        "creator-1"
      )
    ).rejects.toBeInstanceOf(HttpError);
  });

  test("creates task and emits notifications", async () => {
    const taskRepo = {
      create: jest.fn().mockResolvedValue({ ...baseTask }),
    };
    const notificationRepo = { create: jest.fn() };
    const userRepo = { findById: jest.fn().mockResolvedValue({ id: "assignee-1" }) };
    const { io, chain } = mockIo();

    const service = new TaskService(
      taskRepo as any,
      notificationRepo as any,
      userRepo as any,
      io as any
    );

    const task = await service.create(
      {
        title: "New task",
        description: "body",
        dueDate: new Date().toISOString(),
        priority: priorityEnum.Enum.HIGH,
        status: statusEnum.Enum.TODO,
        assignedToId: "assignee-1",
      },
      "creator-1"
    );

    expect(taskRepo.create).toHaveBeenCalled();
    expect(io.to).toHaveBeenCalledWith("tasks");
    expect(chain.emit).toHaveBeenCalledWith("task:updated", expect.anything());
    expect(io.to).toHaveBeenCalledWith("user:assignee-1");
  });

  test("updates task assignee and records notification", async () => {
    const taskRepo = {
      findById: jest.fn().mockResolvedValue({ ...baseTask }),
      update: jest.fn().mockResolvedValue({
        ...baseTask,
        assignedToId: "assignee-2",
      }),
    };
    const notificationRepo = { create: jest.fn() };
    const userRepo = {
      findById: jest
        .fn()
        .mockResolvedValueOnce({ id: "assignee-2" }) // new assignee exists
        .mockResolvedValue({ id: "assignee-2" }),
    };
    const { io, chain } = mockIo();

    const service = new TaskService(
      taskRepo as any,
      notificationRepo as any,
      userRepo as any,
      io as any
    );

    await service.update("task-1", { assignedToId: "assignee-2" });

    expect(notificationRepo.create).toHaveBeenCalled();
    expect(io.to).toHaveBeenCalledWith("user:assignee-2");
    expect(chain.emit).toHaveBeenCalledWith("task:updated", expect.anything());
  });
});

