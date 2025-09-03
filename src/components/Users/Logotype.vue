<script>
export default {
  data() {
    return {
      images: []
    };
  },
  methods: {
    async loadImages() {
      const img = await import('../../Images/NewLogo.PNG');
      this.images.push(img.default);
    },
  },
  mounted() {
    this.loadImages();
  },
};
</script>