export type RequesterContext = {
	id: string;
	role?: string;
};

export type CreateJobApplicationData = {
  postId: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  collegeName: string;
  yearsOfExperience?: string | null;
  expectedSalary: string;
  location: string;
  resume: string;
};

export type UpdateJobApplicationData = Partial<Omit<CreateJobApplicationData, 'postId'>>;


