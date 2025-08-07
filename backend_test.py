#!/usr/bin/env python3
"""
Comprehensive Backend Testing Suite for Task Management Application
Tests authentication, CRUD operations, error handling, and performance
"""

import requests
import json
import time
from datetime import datetime, timedelta
from typing import Dict, List, Optional
import uuid

# Configuration
BASE_URL = "https://8fc8ccc9-a10b-4ce8-9c3c-952e5e108c4c.preview.emergentagent.com/api"
TIMEOUT = 10

class BackendTester:
    def __init__(self):
        self.session = requests.Session()
        self.session.timeout = TIMEOUT
        self.auth_token = None
        self.test_user_id = None
        self.test_user_email = None
        self.test_user_password = "SecurePass123!"
        self.test_results = []
        self.created_tasks = []
        self.created_projects = []
        
    def log_result(self, test_name: str, success: bool, message: str, response_time: float = 0):
        """Log test result"""
        status = "✅ PASS" if success else "❌ FAIL"
        self.test_results.append({
            'test': test_name,
            'success': success,
            'message': message,
            'response_time': response_time
        })
        print(f"{status} {test_name}: {message} ({response_time:.3f}s)")
        
    def make_request(self, method: str, endpoint: str, data: dict = None, headers: dict = None, expect_error: bool = False):
        """Make HTTP request with error handling"""
        url = f"{BASE_URL}{endpoint}"
        request_headers = {"Content-Type": "application/json"}
        
        if headers:
            request_headers.update(headers)
            
        if self.auth_token and "Authorization" not in request_headers:
            request_headers["Authorization"] = f"Bearer {self.auth_token}"
            
        start_time = time.time()
        
        try:
            if method.upper() == "GET":
                response = self.session.get(url, headers=request_headers, params=data)
            elif method.upper() == "POST":
                response = self.session.post(url, headers=request_headers, json=data)
            elif method.upper() == "PUT":
                response = self.session.put(url, headers=request_headers, json=data)
            elif method.upper() == "DELETE":
                response = self.session.delete(url, headers=request_headers)
            else:
                raise ValueError(f"Unsupported method: {method}")
                
            response_time = time.time() - start_time
            
            if not expect_error and response.status_code >= 400:
                return None, response_time, f"HTTP {response.status_code}: {response.text}"
                
            return response, response_time, None
            
        except Exception as e:
            response_time = time.time() - start_time
            return None, response_time, f"Request failed: {str(e)} - URL: {url} - Headers: {request_headers}"

    def test_user_registration(self):
        """Test user registration endpoint"""
        self.test_user_email = f"sarah.johnson+{int(time.time())}@techcorp.com"
        user_data = {
            "email": self.test_user_email,
            "name": "Sarah Johnson",
            "password": self.test_user_password
        }
        
        response, response_time, error = self.make_request("POST", "/auth/register", user_data)
        
        if error:
            self.log_result("User Registration", False, error, response_time)
            return False
            
        if response.status_code == 200:
            data = response.json()
            if "id" in data and "email" in data and data["email"] == self.test_user_email:
                self.test_user_id = data["id"]
                self.log_result("User Registration", True, f"User created successfully with ID: {data['id']}", response_time)
                return True
            else:
                self.log_result("User Registration", False, "Invalid response format", response_time)
                return False
        else:
            self.log_result("User Registration", False, f"HTTP {response.status_code}: {response.text}", response_time)
            return False

    def test_duplicate_registration(self):
        """Test duplicate email registration should fail"""
        if not self.test_user_id or not self.test_user_email:
            self.log_result("Duplicate Registration", False, "No test user created", 0)
            return False
            
        # Try to register with same email - don't include auth token
        user_data = {
            "email": self.test_user_email,  # Use same email
            "name": "Another Sarah",
            "password": "AnotherPass123!"
        }
        
        # Temporarily remove auth token for registration test
        temp_token = self.auth_token
        self.auth_token = None
        
        response, response_time, error = self.make_request("POST", "/auth/register", user_data, expect_error=True)
        
        # Restore token
        self.auth_token = temp_token
        
        if response and response.status_code == 400:
            self.log_result("Duplicate Registration", True, "Correctly rejected duplicate email", response_time)
            return True
        else:
            response_info = f"Status: {response.status_code if response else 'None'}, Body: {response.text if response else 'None'}, Error: {error if error else 'None'}"
            self.log_result("Duplicate Registration", False, f"Should have rejected duplicate email - {response_info}", response_time)
            return False

    def test_user_login(self):
        """Test user login endpoint"""
        if not self.test_user_id or not self.test_user_email:
            self.log_result("User Login", False, "No test user available", 0)
            return False
            
        login_data = {
            "email": self.test_user_email,  # Use stored email
            "password": self.test_user_password
        }
        
        response, response_time, error = self.make_request("POST", "/auth/login", login_data)
        
        if error:
            self.log_result("User Login", False, error, response_time)
            return False
            
        if response.status_code == 200:
            data = response.json()
            if "access_token" in data and "user" in data:
                self.auth_token = data["access_token"]
                self.log_result("User Login", True, "Login successful, token received", response_time)
                return True
            else:
                self.log_result("User Login", False, "Invalid login response format", response_time)
                return False
        else:
            self.log_result("User Login", False, f"HTTP {response.status_code}: {response.text}", response_time)
            return False

    def test_invalid_login(self):
        """Test login with invalid credentials"""
        login_data = {
            "email": "nonexistent@example.com",
            "password": "wrongpassword"
        }
        
        # Don't include auth token for login test
        temp_token = self.auth_token
        self.auth_token = None
        
        response, response_time, error = self.make_request("POST", "/auth/login", login_data, expect_error=True)
        
        # Restore token
        self.auth_token = temp_token
        
        if response and response.status_code == 400:
            self.log_result("Invalid Login", True, "Correctly rejected invalid credentials", response_time)
            return True
        else:
            response_info = f"Status: {response.status_code if response else 'None'}, Body: {response.text if response else 'None'}"
            self.log_result("Invalid Login", False, f"Should have rejected invalid credentials - {response_info}", response_time)
            return False

    def test_protected_route_without_token(self):
        """Test accessing protected route without token"""
        # Temporarily remove token
        temp_token = self.auth_token
        self.auth_token = None
        
        response, response_time, error = self.make_request("GET", "/auth/me", expect_error=True)
        
        # Restore token
        self.auth_token = temp_token
        
        if response and response.status_code == 401:
            self.log_result("Protected Route No Token", True, "Correctly rejected request without token", response_time)
            return True
        else:
            response_info = f"Status: {response.status_code if response else 'None'}, Body: {response.text if response else 'None'}"
            self.log_result("Protected Route No Token", False, f"Should have rejected request without token - {response_info}", response_time)
            return False

    def test_auth_me_endpoint(self):
        """Test /auth/me endpoint"""
        if not self.auth_token:
            self.log_result("Auth Me Endpoint", False, "No auth token available", 0)
            return False
            
        response, response_time, error = self.make_request("GET", "/auth/me")
        
        if error:
            self.log_result("Auth Me Endpoint", False, error, response_time)
            return False
            
        if response.status_code == 200:
            data = response.json()
            if "id" in data and "email" in data and "name" in data:
                self.log_result("Auth Me Endpoint", True, f"User info retrieved: {data['name']}", response_time)
                return True
            else:
                self.log_result("Auth Me Endpoint", False, "Invalid user info format", response_time)
                return False
        else:
            self.log_result("Auth Me Endpoint", False, f"HTTP {response.status_code}: {response.text}", response_time)
            return False

    def test_task_creation(self):
        """Test task creation endpoint"""
        if not self.auth_token:
            self.log_result("Task Creation", False, "No auth token available", 0)
            return False
            
        task_data = {
            "title": "Implement user authentication system",
            "description": "Set up JWT-based authentication with login and registration endpoints",
            "priority": "high",
            "due_date": (datetime.utcnow() + timedelta(days=7)).isoformat()
        }
        
        response, response_time, error = self.make_request("POST", "/tasks", task_data)
        
        if error:
            self.log_result("Task Creation", False, error, response_time)
            return False
            
        if response.status_code == 200:
            data = response.json()
            if "id" in data and data["title"] == task_data["title"]:
                self.created_tasks.append(data["id"])
                self.log_result("Task Creation", True, f"Task created with ID: {data['id']}", response_time)
                return True
            else:
                self.log_result("Task Creation", False, "Invalid task creation response", response_time)
                return False
        else:
            self.log_result("Task Creation", False, f"HTTP {response.status_code}: {response.text}", response_time)
            return False

    def test_task_creation_minimal(self):
        """Test task creation with minimal required fields"""
        if not self.auth_token:
            self.log_result("Task Creation Minimal", False, "No auth token available", 0)
            return False
            
        task_data = {
            "title": "Review code changes"
        }
        
        response, response_time, error = self.make_request("POST", "/tasks", task_data)
        
        if error:
            self.log_result("Task Creation Minimal", False, error, response_time)
            return False
            
        if response.status_code == 200:
            data = response.json()
            if "id" in data and data["title"] == task_data["title"]:
                self.created_tasks.append(data["id"])
                self.log_result("Task Creation Minimal", True, f"Minimal task created with ID: {data['id']}", response_time)
                return True
            else:
                self.log_result("Task Creation Minimal", False, "Invalid minimal task response", response_time)
                return False
        else:
            self.log_result("Task Creation Minimal", False, f"HTTP {response.status_code}: {response.text}", response_time)
            return False

    def test_task_retrieval(self):
        """Test task retrieval endpoint"""
        if not self.auth_token:
            self.log_result("Task Retrieval", False, "No auth token available", 0)
            return False
            
        response, response_time, error = self.make_request("GET", "/tasks")
        
        if error:
            self.log_result("Task Retrieval", False, error, response_time)
            return False
            
        if response.status_code == 200:
            data = response.json()
            if isinstance(data, list):
                self.log_result("Task Retrieval", True, f"Retrieved {len(data)} tasks", response_time)
                return True
            else:
                self.log_result("Task Retrieval", False, "Invalid task list format", response_time)
                return False
        else:
            self.log_result("Task Retrieval", False, f"HTTP {response.status_code}: {response.text}", response_time)
            return False

    def test_individual_task_retrieval(self):
        """Test individual task retrieval"""
        if not self.created_tasks:
            self.log_result("Individual Task Retrieval", False, "No tasks created", 0)
            return False
            
        task_id = self.created_tasks[0]
        response, response_time, error = self.make_request("GET", f"/tasks/{task_id}")
        
        if error:
            self.log_result("Individual Task Retrieval", False, error, response_time)
            return False
            
        if response.status_code == 200:
            data = response.json()
            if "id" in data and data["id"] == task_id:
                self.log_result("Individual Task Retrieval", True, f"Retrieved task: {data['title']}", response_time)
                return True
            else:
                self.log_result("Individual Task Retrieval", False, "Invalid individual task response", response_time)
                return False
        else:
            self.log_result("Individual Task Retrieval", False, f"HTTP {response.status_code}: {response.text}", response_time)
            return False

    def test_task_update(self):
        """Test task update endpoint"""
        if not self.created_tasks:
            self.log_result("Task Update", False, "No tasks created", 0)
            return False
            
        task_id = self.created_tasks[0]
        update_data = {
            "status": "in_progress",
            "description": "Updated description with progress notes"
        }
        
        response, response_time, error = self.make_request("PUT", f"/tasks/{task_id}", update_data)
        
        if error:
            self.log_result("Task Update", False, error, response_time)
            return False
            
        if response.status_code == 200:
            data = response.json()
            if data["status"] == "in_progress" and "Updated description" in data["description"]:
                self.log_result("Task Update", True, f"Task updated successfully", response_time)
                return True
            else:
                self.log_result("Task Update", False, "Task update not reflected", response_time)
                return False
        else:
            self.log_result("Task Update", False, f"HTTP {response.status_code}: {response.text}", response_time)
            return False

    def test_project_creation(self):
        """Test project creation endpoint"""
        if not self.auth_token:
            self.log_result("Project Creation", False, "No auth token available", 0)
            return False
            
        project_data = {
            "name": "Mobile App Development",
            "description": "Cross-platform mobile application for task management"
        }
        
        response, response_time, error = self.make_request("POST", "/projects", project_data)
        
        if error:
            self.log_result("Project Creation", False, error, response_time)
            return False
            
        if response.status_code == 200:
            data = response.json()
            if "id" in data and data["name"] == project_data["name"]:
                self.created_projects.append(data["id"])
                self.log_result("Project Creation", True, f"Project created with ID: {data['id']}", response_time)
                return True
            else:
                self.log_result("Project Creation", False, "Invalid project creation response", response_time)
                return False
        else:
            self.log_result("Project Creation", False, f"HTTP {response.status_code}: {response.text}", response_time)
            return False

    def test_project_retrieval(self):
        """Test project retrieval endpoint"""
        if not self.auth_token:
            self.log_result("Project Retrieval", False, "No auth token available", 0)
            return False
            
        response, response_time, error = self.make_request("GET", "/projects")
        
        if error:
            self.log_result("Project Retrieval", False, error, response_time)
            return False
            
        if response.status_code == 200:
            data = response.json()
            if isinstance(data, list):
                self.log_result("Project Retrieval", True, f"Retrieved {len(data)} projects", response_time)
                return True
            else:
                self.log_result("Project Retrieval", False, "Invalid project list format", response_time)
                return False
        else:
            self.log_result("Project Retrieval", False, f"HTTP {response.status_code}: {response.text}", response_time)
            return False

    def test_task_project_filtering(self):
        """Test task filtering by project_id"""
        if not self.created_projects:
            self.log_result("Task Project Filtering", False, "No projects created", 0)
            return False
            
        # Create a task with project_id
        project_id = self.created_projects[0]
        task_data = {
            "title": "Design mobile UI mockups",
            "project_id": project_id
        }
        
        response, response_time, error = self.make_request("POST", "/tasks", task_data)
        if not response or response.status_code != 200:
            self.log_result("Task Project Filtering", False, "Failed to create project task", response_time)
            return False
            
        # Test filtering
        response, response_time, error = self.make_request("GET", "/tasks", {"project_id": project_id})
        
        if error:
            self.log_result("Task Project Filtering", False, error, response_time)
            return False
            
        if response.status_code == 200:
            data = response.json()
            if isinstance(data, list) and len(data) > 0:
                # Check if all tasks belong to the project
                all_match = all(task.get("project_id") == project_id for task in data)
                if all_match:
                    self.log_result("Task Project Filtering", True, f"Filtered {len(data)} tasks by project", response_time)
                    return True
                else:
                    self.log_result("Task Project Filtering", False, "Some tasks don't match project filter", response_time)
                    return False
            else:
                self.log_result("Task Project Filtering", False, "No tasks found for project", response_time)
                return False
        else:
            self.log_result("Task Project Filtering", False, f"HTTP {response.status_code}: {response.text}", response_time)
            return False

    def test_dashboard_stats(self):
        """Test dashboard statistics endpoint"""
        if not self.auth_token:
            self.log_result("Dashboard Stats", False, "No auth token available", 0)
            return False
            
        response, response_time, error = self.make_request("GET", "/dashboard/stats")
        
        if error:
            self.log_result("Dashboard Stats", False, error, response_time)
            return False
            
        if response.status_code == 200:
            data = response.json()
            required_fields = ["total_tasks", "completed_tasks", "in_progress_tasks", "todo_tasks", "overdue_tasks", "total_projects"]
            
            if all(field in data for field in required_fields):
                # Verify counts make sense
                total = data["total_tasks"]
                sum_statuses = data["completed_tasks"] + data["in_progress_tasks"] + data["todo_tasks"]
                
                if total >= sum_statuses:  # Allow for other statuses
                    self.log_result("Dashboard Stats", True, f"Stats: {total} total tasks, {data['total_projects']} projects", response_time)
                    return True
                else:
                    self.log_result("Dashboard Stats", False, "Task count inconsistency", response_time)
                    return False
            else:
                self.log_result("Dashboard Stats", False, "Missing required stats fields", response_time)
                return False
        else:
            self.log_result("Dashboard Stats", False, f"HTTP {response.status_code}: {response.text}", response_time)
            return False

    def test_project_cascade_delete(self):
        """Test project deletion cascades to tasks"""
        if not self.created_projects:
            self.log_result("Project Cascade Delete", False, "No projects created", 0)
            return False
            
        project_id = self.created_projects[0]
        
        # First check how many tasks exist for this project
        response, _, _ = self.make_request("GET", "/tasks", {"project_id": project_id})
        initial_task_count = len(response.json()) if response and response.status_code == 200 else 0
        
        # Delete the project
        response, response_time, error = self.make_request("DELETE", f"/projects/{project_id}")
        
        if error:
            self.log_result("Project Cascade Delete", False, error, response_time)
            return False
            
        if response.status_code == 200:
            # Check that tasks are also deleted
            response, _, _ = self.make_request("GET", "/tasks", {"project_id": project_id})
            remaining_tasks = len(response.json()) if response and response.status_code == 200 else 0
            
            if remaining_tasks == 0:
                self.log_result("Project Cascade Delete", True, f"Project deleted with {initial_task_count} tasks", response_time)
                return True
            else:
                self.log_result("Project Cascade Delete", False, f"{remaining_tasks} tasks not deleted", response_time)
                return False
        else:
            self.log_result("Project Cascade Delete", False, f"HTTP {response.status_code}: {response.text}", response_time)
            return False

    def test_error_handling(self):
        """Test various error conditions"""
        tests_passed = 0
        total_tests = 0
        
        # Test invalid JSON
        total_tests += 1
        try:
            response = self.session.post(f"{BASE_URL}/tasks", 
                                       headers={"Authorization": f"Bearer {self.auth_token}"},
                                       data="invalid json")
            if response.status_code >= 400:
                tests_passed += 1
        except:
            pass
            
        # Test missing required fields
        total_tests += 1
        response, _, _ = self.make_request("POST", "/tasks", {}, expect_error=True)
        if response and response.status_code >= 400:
            tests_passed += 1
            
        # Test invalid UUID
        total_tests += 1
        response, _, _ = self.make_request("GET", "/tasks/invalid-uuid", expect_error=True)
        if response and response.status_code >= 400:
            tests_passed += 1
            
        # Test non-existent resource
        total_tests += 1
        fake_uuid = str(uuid.uuid4())
        response, _, _ = self.make_request("GET", f"/tasks/{fake_uuid}", expect_error=True)
        if response and response.status_code == 404:
            tests_passed += 1
            
        success = tests_passed == total_tests
        self.log_result("Error Handling", success, f"{tests_passed}/{total_tests} error conditions handled correctly", 0)
        return success

    def test_user_isolation(self):
        """Test that users can't access other users' data"""
        # Create a second user
        test_email2 = f"mike.wilson+{int(time.time())}@techcorp.com"
        user_data2 = {
            "email": test_email2,
            "name": "Mike Wilson",
            "password": "AnotherSecure123!"
        }
        
        response, _, _ = self.make_request("POST", "/auth/register", user_data2)
        if not response or response.status_code != 200:
            self.log_result("User Isolation", False, "Failed to create second user", 0)
            return False
            
        # Login as second user
        login_data2 = {
            "email": test_email2,
            "password": "AnotherSecure123!"
        }
        
        response, _, _ = self.make_request("POST", "/auth/login", login_data2)
        if not response or response.status_code != 200:
            self.log_result("User Isolation", False, "Failed to login second user", 0)
            return False
            
        second_user_token = response.json()["access_token"]
        
        # Try to access first user's tasks with second user's token
        original_token = self.auth_token
        self.auth_token = second_user_token
        
        response, response_time, error = self.make_request("GET", "/tasks")
        
        # Restore original token
        self.auth_token = original_token
        
        if response and response.status_code == 200:
            data = response.json()
            # Second user should see no tasks (or only their own)
            if len(data) == 0:
                self.log_result("User Isolation", True, "Users properly isolated", response_time)
                return True
            else:
                self.log_result("User Isolation", False, f"Second user can see {len(data)} tasks", response_time)
                return False
        else:
            self.log_result("User Isolation", False, "Failed to test user isolation", response_time)
            return False

    def test_performance_load(self):
        """Test performance with multiple tasks"""
        if not self.auth_token:
            self.log_result("Performance Load", False, "No auth token available", 0)
            return False
            
        # Create 20 tasks quickly
        start_time = time.time()
        created_count = 0
        
        for i in range(20):
            task_data = {
                "title": f"Performance test task {i+1}",
                "description": f"This is task number {i+1} for performance testing",
                "priority": ["low", "medium", "high"][i % 3],
                "status": ["todo", "in_progress", "completed"][i % 3]
            }
            
            response, _, _ = self.make_request("POST", "/tasks", task_data)
            if response and response.status_code == 200:
                created_count += 1
                
        total_time = time.time() - start_time
        avg_time = total_time / 20 if created_count > 0 else 0
        
        if created_count >= 18 and avg_time < 1.0:  # Allow 2 failures, avg < 1s
            self.log_result("Performance Load", True, f"Created {created_count}/20 tasks, avg {avg_time:.3f}s", total_time)
            return True
        else:
            self.log_result("Performance Load", False, f"Only {created_count}/20 tasks created, avg {avg_time:.3f}s", total_time)
            return False

    def cleanup_test_data(self):
        """Clean up created test data"""
        if not self.auth_token:
            return
            
        # Delete created tasks
        for task_id in self.created_tasks:
            self.make_request("DELETE", f"/tasks/{task_id}")
            
        # Delete created projects
        for project_id in self.created_projects:
            self.make_request("DELETE", f"/projects/{project_id}")

    def run_all_tests(self):
        """Run all backend tests"""
        print("🚀 Starting Comprehensive Backend Testing Suite")
        print("=" * 60)
        
        # Authentication Tests
        print("\n📋 AUTHENTICATION TESTING")
        print("-" * 30)
        self.test_user_registration()
        self.test_duplicate_registration()
        self.test_user_login()
        self.test_invalid_login()
        self.test_protected_route_without_token()
        self.test_auth_me_endpoint()
        
        # Task CRUD Tests
        print("\n📋 TASK CRUD TESTING")
        print("-" * 30)
        self.test_task_creation()
        self.test_task_creation_minimal()
        self.test_task_retrieval()
        self.test_individual_task_retrieval()
        self.test_task_update()
        
        # Project CRUD Tests
        print("\n📋 PROJECT CRUD TESTING")
        print("-" * 30)
        self.test_project_creation()
        self.test_project_retrieval()
        self.test_task_project_filtering()
        
        # Dashboard Tests
        print("\n📋 DASHBOARD TESTING")
        print("-" * 30)
        self.test_dashboard_stats()
        
        # Advanced Tests
        print("\n📋 ADVANCED TESTING")
        print("-" * 30)
        self.test_project_cascade_delete()
        self.test_error_handling()
        self.test_user_isolation()
        self.test_performance_load()
        
        # Cleanup
        print("\n📋 CLEANUP")
        print("-" * 30)
        self.cleanup_test_data()
        
        # Summary
        print("\n" + "=" * 60)
        print("📊 TEST SUMMARY")
        print("=" * 60)
        
        passed = sum(1 for result in self.test_results if result['success'])
        total = len(self.test_results)
        
        print(f"Total Tests: {total}")
        print(f"Passed: {passed}")
        print(f"Failed: {total - passed}")
        print(f"Success Rate: {(passed/total)*100:.1f}%")
        
        # Show failed tests
        failed_tests = [result for result in self.test_results if not result['success']]
        if failed_tests:
            print(f"\n❌ FAILED TESTS ({len(failed_tests)}):")
            for test in failed_tests:
                print(f"  • {test['test']}: {test['message']}")
        
        # Show slow tests
        slow_tests = [result for result in self.test_results if result['response_time'] > 0.5]
        if slow_tests:
            print(f"\n⚠️  SLOW TESTS (>500ms):")
            for test in slow_tests:
                print(f"  • {test['test']}: {test['response_time']:.3f}s")
                
        return passed == total

if __name__ == "__main__":
    tester = BackendTester()
    success = tester.run_all_tests()
    exit(0 if success else 1)