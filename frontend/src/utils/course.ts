export function courseTitle({ code, name }: Pick<Course, 'code' | 'name'>) {
    return name.startsWith(`${code} `) ? name.slice(code.length + 1) : name
}
