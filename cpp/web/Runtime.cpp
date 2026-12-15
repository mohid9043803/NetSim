#ifdef NETSIM_BUILD
// Minimal single-threaded C++ runtime for the WASI build.
#include <cstdlib>
void *operator new(std::size_t size) {
    if (auto p = std::malloc(size ? size : 1))
        return p;
    std::abort();
}
void operator delete(void *p) noexcept { std::free(p); }
template class std::basic_string<char>;
void std::__libcpp_verbose_abort(const char *, ...) { std::abort(); }
#endif
