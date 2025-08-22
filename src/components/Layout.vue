<script setup>
import alameen from '../assets/alameen.jpeg'
</script>

<template>
  <div class="min-h-screen flex flex-col">
    <header class="bg-blue-600 text-white p-4 flex items-center justify-between shadow-md">
    
      <img
        :src="alameen"
        alt="Logo"
        class="w-16 h-16 rounded-full border-2 border-white object-cover"
      />

   
      <h1 class="text-xl font-bold text-center flex-1">ALameen Soft</h1>

     
      <div class="w-10"></div>
    </header>

   <main class="flex-grow px-4 pb-4">
  <slot />
</main>


   <footer class="bg-gray-800 text-white text-center p-3 text-sm">
  @Alameen Soft
</footer>
  </div>
</template>
