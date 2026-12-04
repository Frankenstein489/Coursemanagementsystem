import { createContext, useState, useContext, useEffect, useCallback } from "react";
import api, { hasValidToken } from "../api";

const AppContext = createContext();

export const AppProvider = ({ children }) => {
	const [user, setUser] = useState(null);
	const [courses, setCourses] = useState([]);
	const [students, setStudents] = useState([]);
	const [teachers, setTeachers] = useState([]);
	const [subjects, setSubjects] = useState([]);

	const getCourses = async () => {
		try {
			const response = await api.get("/getcourse");
			setCourses(response.data.result);
		} catch (error) {
			console.error("Error fetching courses:", error);
		}
	};

	const getStudents = async () => {
		try {
			const response = await api.get("/getstudent");
			setStudents(response.data.result);
		} catch (error) {
			console.error("Error fetching students:", error);
		}
	};

	const getTeachers = async () => {
		try {
			const response = await api.get("/getteacher");
			setTeachers(response.data.result);
		} catch (error) {
			console.error("Error fetching teachers:", error);
		}
	};

	const getSubjects = async () => {
		try {
			const response = await api.get("/getsubject");
			setSubjects(response.data.result);
		} catch (error) {
			console.error("Error fetching subjects:", error);
		}
	};

	// The API now requires a login, so data is loaded after sign-in
	// (and on page refresh if a valid token is still stored).
	const loadAll = useCallback(() => {
		getCourses();
		getStudents();
		getTeachers();
		getSubjects();
	}, []);

	const resetData = useCallback(() => {
		setUser(null);
		setCourses([]);
		setStudents([]);
		setTeachers([]);
		setSubjects([]);
	}, []);

	useEffect(() => {
		if (hasValidToken()) loadAll();
	}, [loadAll]);

	return (
		<AppContext.Provider
			value={{
				user,
				setUser,
				courses,
				setCourses,
				students,
				setStudents,
				teachers,
				setTeachers,
				getCourses,
				getStudents,
				getTeachers,
				subjects,
				setSubjects,
				getSubjects,
				loadAll,
				resetData,
			}}>
			{children}
		</AppContext.Provider>
	);
};

export const useAppContext = () => useContext(AppContext);
