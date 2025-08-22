<script setup>
import Layout from './Layout.vue';
import UserCard from './UserCard.vue';
import axios from 'axios';
import { ref, computed, onMounted } from 'vue';

const name = ref('');
const jobtitle = ref('');
const email = ref('');
const department = ref('');
const isAdmin = ref(false);
const profilePicture = ref('');
const imageFile = ref(null);
const editingId = ref(null);


const employees = ref([]);


const search = ref('');
const selectedDepartment = ref('All');
const selectedJobTitle = ref('All');
const filterAdminOnly = ref(false);

const fetchEmployees = async () => {
  try {
    const res = await axios.get('http://localhost:3000/employees');
    employees.value = res.data;
  } catch (err) {
    console.error('Fetch failed:', err);
  }
};

onMounted(fetchEmployees);


const submitEmployee = async () => {
  if (!name.value || !email.value) return;

  let uploadedUrl = profilePicture.value || 'https://via.placeholder.com/100';

  if (imageFile.value) {
    const formData = new FormData();
    formData.append('file', imageFile.value);

    try {
      const res = await axios.post('http://localhost:3000/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      uploadedUrl = 'http://localhost:3000' + res.data.url;
    } catch (err) {
      console.error('Image upload failed:', err);
    }
  }

  const emp = {
    name: name.value,
    jobtitle: jobtitle.value,
    email: email.value,
    department: department.value,
    isAdmin: isAdmin.value,
    profilePicture: uploadedUrl
  };

  try {
    if (editingId.value) {
      await axios.put(`http://localhost:3000/employees/${editingId.value}`, emp);
      const idx = employees.value.findIndex(e => e.id === editingId.value);
      if (idx !== -1) employees.value[idx] = { ...emp, id: editingId.value };
    } else {
      const res = await axios.post('http://localhost:3000/employees', emp);
      employees.value.push(res.data);
    }
    resetForm();
  } catch (err) {
    console.error('Save failed:', err);
  }
};

const deleteEmployee = async (id) => {
  const confirmDelete = confirm('Are you sure you want to delete this employee?');
  if (!confirmDelete) return;

  try {
    await axios.delete(`http://localhost:3000/employees/${id}`);
    employees.value = employees.value.filter(emp => emp.id !== id);
  } catch (err) {
    console.error('Delete failed:', err);
  }
};

const editEmployee = (emp) => {
  name.value = emp.name;
  jobtitle.value = emp.jobtitle;
  email.value = emp.email;
  department.value = emp.department;
  isAdmin.value = emp.isAdmin;
  profilePicture.value = emp.profilePicture;
  imageFile.value = null;
  editingId.value = emp.id;
};

const cancelEdit = () => resetForm();

const resetForm = () => {
  name.value = '';
  jobtitle.value = '';
  email.value = '';
  department.value = '';
  isAdmin.value = false;
  profilePicture.value = '';
  imageFile.value = null;
  editingId.value = null;
};


const departments = computed(() => ['All', ...new Set(employees.value.map(emp => emp.department || 'Unknown'))]);
const jobTitles = computed(() => ['All', ...new Set(employees.value.map(emp => emp.jobtitle || 'Unknown'))]);


const filteredUsers = computed(() => {
  return employees.value.filter(emp => {
    const matches = {
      name: emp.name?.toLowerCase().includes(search.value.toLowerCase()),
      department: selectedDepartment.value === 'All' || emp.department === selectedDepartment.value,
      job: selectedJobTitle.value === 'All' || emp.jobtitle === selectedJobTitle.value,
      admin: !filterAdminOnly.value || [true, 1, '1', 'true'].includes(emp.isAdmin),
    };

    return Object.values(matches).every(Boolean); 
  });
});
</script>

<template>
  <Layout>
    <div class="p-6 max-w-7xl mx-auto space-y-8">

      <div class="flex flex-col lg:flex-row gap-10">
     >
        <div class="w-full lg:w-2/3 space-y-6">
          <div class="space-y-2">
            <input
              v-model="search"
              placeholder="Search by name..."
              class="border p-2 rounded w-full bg-black text-white placeholder-green-500"
            />
            <div class="flex flex-wrap gap-4">
              <select v-model="selectedDepartment" class="border p-2 rounded bg-white text-black">
                <option v-for="dept in departments" :key="dept" :value="dept">{{ dept }}</option>
              </select>
              <select v-model="selectedJobTitle" class="border p-2 rounded bg-white text-black">
                <option v-for="job in jobTitles" :key="job" :value="job">{{ job }}</option>
              </select>
              <label class="flex items-center gap-2 text-sm">
                <input type="checkbox" v-model="filterAdminOnly" />
                <span class="text-black">Only show admins</span>
              </label>
            </div>
          </div>

          <div class="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            <UserCard
              v-for="user in filteredUsers"
              :key="user.id"
              v-bind="user"
              @edit="editEmployee(user)"
              @delete="deleteEmployee(user.id)"
            />
          </div>
        </div>

        <!-- RIGHT: Form -->
        <div class="w-full lg:w-1/3 bg-gray-50 rounded-lg p-6 shadow-md">
          <h2 class="text-xl font-bold mb-4">{{ editingId ? 'Edit' : 'Add' }} Employee</h2>
          <div class="grid grid-cols-1 gap-4">
            <input v-model="name" placeholder="Name" class="border p-2 rounded bg-gray-800 text-white" />
            <input v-model="jobtitle" placeholder="Job Title" class="border p-2 rounded bg-gray-800 text-white" />
            <input v-model="email" placeholder="Email" class="border p-2 rounded bg-gray-800 text-white" />
            <input v-model="department" placeholder="Department" class="border p-2 rounded bg-gray-800 text-white" />
            <input v-model="profilePicture" placeholder="Image URL (optional)" class="border p-2 rounded bg-gray-800 text-white" />
            <input type="file" @change="e => imageFile.value = e.target.files[0]" class="text-sm" />
            <label class="flex items-center gap-2 mt-1">
              <input type="checkbox" v-model="isAdmin" />
              <span class="text-sm text-black">Is Admin</span>
            </label>
          </div>

          <div class="flex gap-4 mt-4">
            <button @click="submitEmployee" class="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">
              {{ editingId ? '✏️ Update' : '➕ Add' }}
            </button>
            <button v-if="editingId" @click="cancelEdit" class="bg-gray-400 text-white px-4 py-2 rounded hover:bg-gray-600">
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  </Layout>
</template>

<style scoped>
.fade-enter-active, .fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter-from, .fade-leave-to {
  opacity: 0;
}
</style>
