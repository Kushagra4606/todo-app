import { Task } from '../types';

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type AppStackParamList = {
  TaskList: undefined;
  AddEditTask: { task?: Task } | undefined;
};
